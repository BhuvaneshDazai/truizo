'use client';

import { useUser } from '@/hooks/use-user';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export default function OrdersPage() {
  const { user } = useUser();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    createClient().from('orders').select('*, items:order_items(*)').eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => { setOrders(data || []); setLoading(false); });
  }, [user]);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="font-display text-4xl mb-8">My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground mb-6">You haven't placed any orders yet.</p>
          <Link href="/shop" className="btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(o => (
            <Link key={o.id} href={`/account/orders/${o.id}`} className="block p-6 border hover:border-primary transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-medium">#{o.order_number}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(o.created_at)}</p>
                </div>
                <div className="text-right">
                  <Badge variant={o.status === 'delivered' ? 'default' : 'outline'}>{o.status}</Badge>
                  <p className="font-display text-lg mt-2">{formatCurrency(o.total)}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {(o.items || []).slice(0, 4).map((it: any) => (
                  <div key={it.id} className="w-16 aspect-[3/4] bg-secondary overflow-hidden">
                    {it.product_image && <img src={it.product_image} alt="" className="w-full h-full object-cover" />}
                  </div>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}