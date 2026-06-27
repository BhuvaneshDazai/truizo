'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Heart, Minus, Plus, Truck, RotateCcw, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCartStore } from '@/store/cart';
import { formatCurrency, calculateDiscount } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export function ProductInfo({ product }: { product: any }) {
  const [size, setSize] = useState<string>('');
  const [color, setColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'sizing' | 'shipping'>('details');
  const router = useRouter();
  const { addItem, toggleWishlist, isInWishlist, setOpen } = useCartStore();

  const colors = (product.colors as any[]) || [];
  const sizes = product.sizes || [];
  const variants = product.variants || [];
  const inWishlist = isInWishlist(product.id);

  const selectedVariant = useMemo(() => {
    return variants.find((v: any) => v.size === size && (color ? v.color_name === color : true));
  }, [variants, size, color]);

  const currentPrice = product.price + (selectedVariant?.price_adjustment || 0);
  const stock = selectedVariant?.stock_quantity ?? product.total_stock;
  const discount = calculateDiscount(currentPrice, product.compare_at_price);

  const handleAddToCart = async () => {
    if (sizes.length > 0 && !size) return toast.error('Please select a size');
    if (colors.length > 0 && !color) return toast.error('Please select a color');

    addItem({
      id: `${product.id}-${selectedVariant?.id || 'default'}-${size}-${color}`,
      productId: product.id,
      variantId: selectedVariant?.id,
      name: product.name,
      slug: product.slug,
      image: product.images?.[0] || '',
      price: currentPrice,
      size, colorName: color,
      colorHex: selectedVariant?.color_hex || colors.find((c: any) => c.name === color)?.hex,
      quantity,
      maxStock: stock,
      sku: selectedVariant?.sku || product.sku,
    });

    const supabase = createClient();
    await supabase.from('products').update({ view_count: product.view_count + 1, total_sold: product.total_sold + quantity }).eq('id', product.id);
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    router.push('/checkout');
  };

  return (
    <div>
      {product.is_new_arrival && <Badge variant="gold" className="mb-3">New Arrival</Badge>}
      {product.category?.name && <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{product.category.name}</p>}
      <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">{product.name}</h1>

      <div className="flex items-center gap-4 mb-6">
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className={`w-1 h-4 ${i < Math.round(product.avg_rating || 0) ? 'bg-gold-500' : 'bg-muted'}`} />
          ))}
        </div>
        <span className="text-sm text-muted-foreground">({product.review_count || 0} reviews)</span>
      </div>

      <div className="flex items-baseline gap-3 mb-6">
        <span className="font-display text-3xl">{formatCurrency(currentPrice)}</span>
        {product.compare_at_price && product.compare_at_price > currentPrice && (
          <>
            <span className="text-lg text-muted-foreground line-through">{formatCurrency(product.compare_at_price)}</span>
            <Badge variant="gold">-{discount}%</Badge>
          </>
        )}
      </div>

      {product.short_description && <p className="text-muted-foreground mb-8 leading-relaxed">{product.short_description}</p>}

      {/* Color */}
      {colors.length > 0 && (
        <div className="mb-6">
          <p className="text-xs uppercase tracking-widest mb-3">Color {color && <span className="text-foreground/60 normal-case tracking-normal ml-2">— {color}</span>}</p>
          <div className="flex gap-3">
            {colors.map((c: any) => (
              <button key={c.name} onClick={() => setColor(c.name)} className={`w-10 h-10 rounded-full border-2 transition-all ${color === c.name ? 'border-primary scale-110' : 'border-border hover:scale-105'}`} style={{ background: c.hex }} title={c.name} aria-label={c.name} />
            ))}
          </div>
        </div>
      )}

      {/* Size */}
      {sizes.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs uppercase tracking-widest">Size {size && <span className="text-foreground/60 normal-case tracking-normal ml-2">— {size}</span>}</p>
            <button onClick={() => setActiveTab('sizing')} className="text-xs underline text-muted-foreground hover:text-foreground">Size guide</button>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {sizes.map((s: string) => (
              <button key={s} onClick={() => setSize(s)} className={`h-12 text-sm border uppercase tracking-wider transition-all ${size === s ? 'bg-primary text-primary-foreground border-primary' : 'hover:border-primary border-border'}`}>{s}</button>
            ))}
          </div>
        </div>
      )}

      {/* Quantity & Add to cart */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="flex items-center border h-12">
          <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-12 flex items-center justify-center hover:bg-secondary"><Minus className="w-4 h-4" /></button>
          <span className="w-12 text-center">{quantity}</span>
          <button onClick={() => setQuantity(Math.min(stock, quantity + 1))} className="w-10 h-12 flex items-center justify-center hover:bg-secondary"><Plus className="w-4 h-4" /></button>
        </div>
        <Button onClick={handleAddToCart} disabled={stock === 0} size="lg" className="flex-1">
          {stock === 0 ? 'Out of Stock' : 'Add to Bag'}
        </Button>
        <button onClick={() => toggleWishlist(product.id)} className="w-12 h-12 border hover:bg-secondary flex items-center justify-center" aria-label="Wishlist">
          <Heart className={`w-5 h-5 ${inWishlist ? 'fill-primary text-primary' : ''}`} />
        </button>
      </div>

      <Button onClick={handleBuyNow} variant="outline" size="lg" className="w-full mb-8">Buy It Now</Button>

      {/* Tabs */}
      <div className="border-y">
        <div className="flex border-b">
          {(['details', 'sizing', 'shipping'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 py-4 text-xs uppercase tracking-widest transition-colors ${activeTab === tab ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}>{tab}</button>
          ))}
        </div>
        <div className="py-6 text-sm text-muted-foreground leading-relaxed">
          {activeTab === 'details' && <p>{product.short_description || 'Premium piece crafted with care.'}</p>}
          {activeTab === 'sizing' && <div className="space-y-2 text-xs"><p className="font-medium text-foreground mb-2">Standard size chart (inches)</p><p>XS: Chest 36, Length 26</p><p>S: Chest 38, Length 27</p><p>M: Chest 40, Length 28</p><p>L: Chest 42, Length 29</p><p>XL: Chest 44, Length 30</p><p>XXL: Chest 46, Length 31</p></div>}
          {activeTab === 'shipping' && <div className="space-y-2"><p>• Standard delivery: 3-7 business days</p><p>• Express delivery: 1-3 business days</p><p>• Free shipping on orders above ₹999</p></div>}
        </div>
      </div>

      {/* Trust signals */}
      <div className="grid grid-cols-3 gap-4 mt-8 text-xs">
        <div className="flex items-start gap-2"><Truck className="w-5 h-5 text-gold-600 flex-shrink-0" /><div><p className="font-medium">Free Shipping</p><p className="text-muted-foreground">Above ₹999</p></div></div>
        <div className="flex items-start gap-2"><RotateCcw className="w-5 h-5 text-gold-600 flex-shrink-0" /><div><p className="font-medium">14-Day Returns</p><p className="text-muted-foreground">Easy returns</p></div></div>
        <div className="flex items-start gap-2"><Shield className="w-5 h-5 text-gold-600 flex-shrink-0" /><div><p className="font-medium">Secure Payment</p><p className="text-muted-foreground">100% secure</p></div></div>
      </div>
    </div>
  );
}