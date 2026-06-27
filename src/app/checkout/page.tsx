'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, CheckCircle, Tag, X } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { useUser } from '@/hooks/use-user';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { openRazorpayCheckout } from '@/lib/razorpay';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart } = useCartStore();
  const { user } = useUser();
  const [step, setStep] = useState<'address' | 'payment'>(user ? 'address' : 'address');
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    full_name: user?.full_name || '', email: user?.email || '', phone: user?.phone || '',
    address_line1: '', address_line2: '', city: '', state: '', pincode: '', country: 'India',
  });
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    createClient().from('website_settings').select('free_shipping_threshold, default_shipping_amount, cod_enabled, brand_name').eq('id', 1).single().then(({ data }) => setSettings(data));
  }, []);

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 md:px-8 lg:px-16 py-20 text-center min-h-screen">
        <h1 className="font-display text-4xl mb-4">Your bag is empty</h1>
        <Button asChild size="lg"><Link href="/shop">Continue Shopping</Link></Button>
      </div>
    );
  }

  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const couponDiscount = couponApplied ? (couponApplied.discount_type === 'percentage' ? Math.min(subtotal * couponApplied.discount_value / 100, couponApplied.max_discount_amount || subtotal) : Math.min(couponApplied.discount_value, subtotal)) : 0;
  const shipping = subtotal >= (settings?.free_shipping_threshold || 999) ? 0 : (settings?.default_shipping_amount || 99);
  const total = subtotal - couponDiscount + shipping;

  const applyCoupon = async () => {
    if (!coupon) return;
    const { data, error } = await createClient().from('coupons').select('*').eq('code', coupon.toUpperCase()).eq('is_active', true).single();
    if (error || !data) return toast.error('Invalid coupon');
    if (data.expires_at && new Date(data.expires_at) < new Date()) return toast.error('Coupon expired');
    if (subtotal < data.min_order_amount) return toast.error(`Minimum order ₹${data.min_order_amount}`);
    setCouponApplied(data);
    toast.success('Coupon applied!');
  };

  const placeOrder = async () => {
    if (!address.full_name || !address.phone || !address.address_line1 || !address.city || !address.state || !address.pincode) {
      return toast.error('Please complete all required fields');
    }
    setLoading(true);
    try {
      // Create order
      const res = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, address, coupon_code: couponApplied?.code, payment_method: paymentMethod === 'cod' ? 'cod' : 'upi' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const order = data.order;

      if (paymentMethod === 'cod') {
        clearCart();
        toast.success('Order placed!');
        router.push(`/checkout/success?order=${order.order_number}&id=${order.id}&method=cod`);
        return;
      }

      // Create Razorpay order
      const rzpRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: total, receipt: order.order_number, notes: { order_id: order.id } }),
      });
      const rzpData = await rzpRes.json();
      if (!rzpRes.ok) throw new Error(rzpData.error);

      // Open checkout
      const response = await openRazorpayCheckout({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: rzpData.amount,
        currency: rzpData.currency,
        name: settings?.brand_name || 'Store',
        description: `Order #${order.order_number}`,
        order_id: rzpData.id,
        prefill: { name: address.full_name, email: address.email, contact: address.phone },
        theme: { color: '#0a0a0a' },
      });

      // Verify
      const verifyRes = await fetch('/api/razorpay/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...response, order_id: order.id }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyData.verified) throw new Error('Payment verification failed');

      clearCart();
      toast.success('Payment successful!');
      router.push(`/checkout/success?order=${order.order_number}&id=${order.id}&method=razorpay`);
    } catch (err: any) {
      toast.error(err.message || 'Order failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 md:px-8 lg:px-16 py-12 min-h-screen">
      <h1 className="font-display text-4xl md:text-5xl mb-12 text-center">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12 max-w-6xl mx-auto">
        <div className="space-y-8">
          {/* Steps */}
          <div className="flex items-center justify-between mb-8">
            {['Address', 'Payment'].map((s, i) => (
              <div key={s} className={`flex items-center gap-2 ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${i === 0 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{i + 1}</div>
                <span className="text-xs uppercase tracking-widest">{s}</span>
              </div>
            ))}
          </div>

          {/* Address */}
          <div className="space-y-4">
            <h2 className="font-display text-2xl mb-4">Shipping Address</h2>
            <div className="grid grid-cols-2 gap-4">
              <Input placeholder="Full Name *" value={address.full_name} onChange={e => setAddress({ ...address, full_name: e.target.value })} />
              <Input placeholder="Phone *" value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} />
            </div>
            <Input type="email" placeholder="Email *" value={address.email} onChange={e => setAddress({ ...address, email: e.target.value })} />
            <Input placeholder="Address Line 1 *" value={address.address_line1} onChange={e => setAddress({ ...address, address_line1: e.target.value })} />
            <Input placeholder="Address Line 2 (optional)" value={address.address_line2} onChange={e => setAddress({ ...address, address_line2: e.target.value })} />
            <div className="grid grid-cols-3 gap-4">
              <Input placeholder="City *" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} />
              <Input placeholder="State *" value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })} />
              <Input placeholder="Pincode *" value={address.pincode} onChange={e => setAddress({ ...address, pincode: e.target.value })} />
            </div>
          </div>

          {/* Payment */}
          <div className="pt-8 border-t">
            <h2 className="font-display text-2xl mb-4">Payment Method</h2>
            <div className="space-y-3">
              <label className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${paymentMethod === 'razorpay' ? 'border-primary bg-secondary' : ''}`}>
                <input type="radio" name="payment" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} className="mt-1" />
                <div>
                  <p className="font-medium">Online Payment</p>
                  <p className="text-xs text-muted-foreground">UPI, Google Pay, PhonePe, Paytm, Cards, Net Banking</p>
                </div>
              </label>
              {settings?.cod_enabled !== false && (
                <label className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-primary bg-secondary' : ''}`}>
                  <input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="mt-1" />
                  <div>
                    <p className="font-medium">Cash on Delivery</p>
                    <p className="text-xs text-muted-foreground">Pay in cash when your order arrives</p>
                  </div>
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="bg-secondary p-6 h-fit lg:sticky lg:top-28">
          <h2 className="font-display text-xl mb-6">Order Summary</h2>
          <div className="space-y-3 mb-6 pb-6 border-b">
            {items.map(i => (
              <div key={i.id} className="flex gap-3 text-sm">
                <div className="w-12 aspect-[3/4] bg-background overflow-hidden flex-shrink-0">
                  {i.image && <img src={i.image} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1">
                  <p className="line-clamp-1">{i.name}</p>
                  <p className="text-xs text-muted-foreground">Qty: {i.quantity}</p>
                </div>
                <p>{formatCurrency(i.price * i.quantity)}</p>
              </div>
            ))}
          </div>

          {/* Coupon */}
          <div className="mb-6 pb-6 border-b">
            <label className="text-xs uppercase tracking-widest mb-2 flex items-center gap-1"><Tag className="w-3 h-3" /> Coupon</label>
            {couponApplied ? (
              <div className="flex items-center justify-between p-3 bg-background border">
                <span className="text-sm font-medium">{couponApplied.code}</span>
                <button onClick={() => { setCouponApplied(null); setCoupon(''); }}><X className="w-4 h-4" /></button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input placeholder="Enter code" value={coupon} onChange={e => setCoupon(e.target.value)} className="h-10" />
                <Button variant="outline" onClick={applyCoupon} size="sm">Apply</Button>
              </div>
            )}
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            {couponDiscount > 0 && <div className="flex justify-between text-green-700"><span>Coupon Discount</span><span>-{formatCurrency(couponDiscount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</span></div>
            <div className="flex justify-between font-display text-lg pt-3 border-t mt-3"><span>Total</span><span>{formatCurrency(total)}</span></div>
          </div>

          <Button size="lg" className="w-full mt-6" onClick={placeOrder} disabled={loading}>
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : paymentMethod === 'cod' ? 'Place Order' : `Pay ${formatCurrency(total)}`}
          </Button>
          <p className="text-xs text-center text-muted-foreground mt-4">By placing your order, you agree to our <Link href="/terms" className="underline">Terms</Link>.</p>
        </aside>
      </div>
    </div>
  );
}