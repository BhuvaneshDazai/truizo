import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { items, address, coupon_code, payment_method } = body;

    if (!items || items.length === 0) return NextResponse.json({ error: 'No items in cart' }, { status: 400 });
    if (!address) return NextResponse.json({ error: 'Shipping address required' }, { status: 400 });

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Get settings
    const { data: settingsRow } = await supabase.from('website_settings').select('free_shipping_threshold, default_shipping_amount, cod_enabled').eq('id', 1).single();
    const settings = settingsRow as any;

    // Calculate totals server-side
    const productIds = items.map((i: any) => i.productId);
    const { data: products } = await supabase.from('products').select('id, name, slug, price, sku, images, track_inventory, total_stock, total_sold').in('id', productIds);

    let subtotal = 0;
    const orderItems: any[] = [];

    for (const item of items) {
      const product = (products as any[])?.find((p: any) => p.id === item.productId);
      if (!product) return NextResponse.json({ error: `Product not found: ${item.productId}` }, { status: 400 });

      let variant: any = null;
      let unitPrice = product.price;
      if (item.variantId) {
        const { data: v } = await supabase.from('product_variants').select('*').eq('id', item.variantId).single();
        variant = v;
        if (variant) unitPrice = product.price + (variant.price_adjustment || 0);
      }

      // Verify stock
      const stock = variant?.stock_quantity ?? product.total_stock;
      if (product.track_inventory && stock < item.quantity) {
        return NextResponse.json({ error: `${product.name} is out of stock` }, { status: 400 });
      }

      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;
      orderItems.push({
        product_id: product.id,
        variant_id: variant?.id || null,
        product_name: product.name,
        product_image: product.images?.[0] || '',
        sku: variant?.sku || product.sku,
        size: item.size || null,
        color_name: item.colorName || null,
        color_hex: item.colorHex || null,
        quantity: item.quantity,
        unit_price: unitPrice,
        total_price: lineTotal,
      });

      // Decrement stock
      if (product.track_inventory) {
        if (variant) {
          await (supabase.from('product_variants') as any).update({ stock_quantity: variant.stock_quantity - item.quantity }).eq('id', variant.id);
        }
        await (supabase.from('products') as any).update({ total_stock: product.total_stock - item.quantity, total_sold: (product.total_sold || 0) + item.quantity }).eq('id', product.id);
        await supabase.from('inventory_logs').insert({
          product_id: product.id,
          variant_id: variant?.id,
          movement_type: 'sale',
          quantity_change: -item.quantity,
          previous_stock: stock,
          new_stock: stock - item.quantity,
          notes: 'Order placed',
          created_by: user?.id,
        });
      }
    }

    // Coupon
    let couponDiscount = 0;
    let couponId: string | null = null;
    let couponCode: string | null = null;
    if (coupon_code) {
      const { data: coupon } = await supabase.from('coupons').select('*').eq('code', coupon_code.toUpperCase()).eq('is_active', true).single();
      const c = coupon as any;
      if (c && (!c.expires_at || new Date(c.expires_at) > new Date()) && subtotal >= c.min_order_amount) {
        if (!c.usage_limit || c.usage_count < c.usage_limit) {
          couponDiscount = c.discount_type === 'percentage' ? Math.min(subtotal * c.discount_value / 100, c.max_discount_amount || subtotal) : Math.min(c.discount_value, subtotal);
          couponId = c.id;
          couponCode = c.code;
          await (supabase.from('coupons') as any).update({ usage_count: c.usage_count + 1 }).eq('id', c.id);
        }
      }
    }

    const shipping = subtotal >= (settings?.free_shipping_threshold || 999) ? 0 : (settings?.default_shipping_amount || 99);
    const total = subtotal - couponDiscount + shipping;

    // Create order
    const { data: order, error: orderError } = await supabase.from('orders').insert({
      user_id: user?.id || null,
      email: address.email,
      phone: address.phone,
      status: payment_method === 'cod' ? 'confirmed' : 'pending',
      payment_status: 'pending',
      payment_method,
      subtotal,
      coupon_discount: couponDiscount,
      coupon_id: couponId,
      coupon_code: couponCode,
      shipping_amount: shipping,
      total,
      currency: 'INR',
      shipping_address: address,
      notes: body.notes,
    }).select().single();

    if (orderError) throw orderError;

    // Create order items
    const itemsWithOrder = orderItems.map((it: any) => ({ ...it, order_id: (order as any).id }));
    await supabase.from('order_items').insert(itemsWithOrder);

    return NextResponse.json({ order, items: itemsWithOrder });
  } catch (err: any) {
    console.error('Create order error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}