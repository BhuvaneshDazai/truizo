import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = await req.json();

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) return NextResponse.json({ error: 'Razorpay not configured' }, { status: 500 });

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return NextResponse.json({ verified: false, error: 'Invalid signature' }, { status: 400 });
    }

    const supabase = await createClient();

    // Update order status
    await supabase.from('orders').update({
      status: 'confirmed',
      payment_status: 'paid',
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paid_at: new Date().toISOString(),
    }).eq('id', order_id);

    // Record payment
    await supabase.from('payments').insert({
      order_id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount: 0,
      currency: 'INR',
      method: 'razorpay',
      status: 'captured',
    });

    return NextResponse.json({ verified: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}