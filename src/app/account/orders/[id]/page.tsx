'use client';

import { useUser } from '@/hooks/use-user';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const statusFlow = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'delivered'];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useUser();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !id) return;
    createClient().from('orders').select('*, items:order_items(*, product:products(*))').eq('id', id).eq('user_id', user.id).single()
      .then(({ data }) => { setOrder(data); setLoading(false); });
  }, [user, id]);

  if (loading) return <div>Loading...</div>;
  if (!order) return <div>Order not found</div>;

  const currentIdx = statusFlow.indexOf(order.status);
  const address = order.shipping_address || {};

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl">Order #{order.order_number}</h1>
          <p className="text-sm text-muted-foreground">{formatDateTime(order.created_at)}</p>
        </div>
        <Badge variant={order.status === 'delivered' ? 'default' : 'outline'} className="text-base">{order.status}</Badge>
      </div>

      {/* Tracking */}
      {currentIdx >= 0 && order.status !== 'cancelled' && (
        <div className="bg-secondary p-6">
          <h2 className="font-display text-lg mb-4">Tracking</h2>
          <div className="flex items-center justify-between">
            {statusFlow.map((s, i) => (
              <div key={s} className="flex-1 flex items-center">
                <div className={`flex flex-col items-center ${i <= currentIdx ? 'text-primary' : 'text-muted-foreground'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${i <= currentIdx ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{i + 1}</div>
                  <p className="text-xs mt-2 capitalize">{s.replace('_', ' ')}</p>
                </div>
                {i < statusFlow.length - 1 && <div className={`flex-1 h-px ${i < currentIdx ? 'bg-primary' : 'bg-muted'}`} />}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Items */}
      <div>
        <h2 className="font-display text-xl mb-4">Items</h2>
        <div className="space-y-3">
          {(order.items || []).map((it: any) => (
            <div key={it.id} className="flex gap-4 p-4 border">
              <div className="w-16 aspect-[3/4] bg-secondary overflow-hidden">
                {it.product_image && <img src={it.product_image} alt="" className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1">
                <p className="font-medium">{it.product_name}</p>
                <p className="text-xs text-muted-foreground">Size: {it.size} {it.color_name && `· ${it.color_name}`}</p>
                <p className="text-xs text-muted-foreground">Qty: {it.quantity}</p>
              </div>
              <p className="font-display">{formatCurrency(it.total_price)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-xs uppercase tracking-widest mb-3">Shipping Address</h3>
          <div className="text-sm space-y-1">
            <p className="font-medium">{address.full_name}</p>
            <p>{address.address_line1}</p>
            {address.address_line2 && <p>{address.address_line2}</p>}
            <p>{address.city}, {address.state} {address.pincode}</p>
            <p>Phone: {address.phone}</p>
          </div>
        </div>
        <div>
          <h3 className="text-xs uppercase tracking-widest mb-3">Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
            {order.coupon_discount > 0 && <div className="flex justify-between"><span>Discount</span><span>-{formatCurrency(order.coupon_discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span>{formatCurrency(order.shipping_amount)}</span></div>
            <div className="flex justify-between font-display text-lg pt-2 border-t"><span>Total</span><span>{formatCurrency(order.total)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}