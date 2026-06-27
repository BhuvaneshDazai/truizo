'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import toast from 'react-hot-toast';

const statuses = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned', 'refunded'];

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<any>(null);

  const load = () => {
    let q = createClient().from('orders').select('*, items:order_items(*)').order('created_at', { ascending: false });
    if (statusFilter !== 'all') q = q.eq('status', statusFilter);
    q.then(({ data }) => setOrders(data || []));
  };
  useEffect(() => { load(); }, [statusFilter]);

  const updateStatus = async (id: string, status: string) => {
    await createClient().from('orders').update({ status }).eq('id', id);
    toast.success('Status updated'); load(); if (selected?.id === id) setSelected({ ...selected, status });
  };

  const filtered = orders.filter(o => [o.order_number, o.email, o.phone].some(f => f?.toLowerCase().includes(search.toLowerCase())));

  return (
    <div>
      <h1 className="font-display text-4xl mb-8">Orders</h1>
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="Search by order #, email, phone..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" /></div>
        <Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All</SelectItem>{statuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
      </div>

      <div className="bg-background border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase tracking-widest"><tr>
            <th className="px-4 py-3 text-left">Order</th><th className="px-4 py-3 text-left">Customer</th>
            <th className="px-4 py-3 text-right">Total</th><th className="px-4 py-3 text-center">Payment</th>
            <th className="px-4 py-3 text-center">Status</th><th className="px-4 py-3 text-right">Date</th>
          </tr></thead>
          <tbody>
            {filtered.length === 0 ? <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No orders</td></tr> :
            filtered.map(o => (
              <tr key={o.id} className="border-t hover:bg-secondary/50 cursor-pointer" onClick={() => setSelected(o)}>
                <td className="px-4 py-3 font-medium">#{o.order_number}</td>
                <td className="px-4 py-3 text-xs"><p>{o.email}</p><p className="text-muted-foreground">{o.phone}</p></td>
                <td className="px-4 py-3 text-right font-display">{formatCurrency(o.total)}</td>
                <td className="px-4 py-3 text-center"><Badge variant={o.payment_status === 'paid' ? 'default' : 'outline'}>{o.payment_status}</Badge></td>
                <td className="px-4 py-3 text-center"><Badge variant={o.status === 'delivered' ? 'default' : 'secondary'}>{o.status}</Badge></td>
                <td className="px-4 py-3 text-right text-xs text-muted-foreground">{formatDateTime(o.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader><DialogTitle>Order #{selected.order_number}</DialogTitle></DialogHeader>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Customer</p><p>{selected.email}</p><p>{selected.phone}</p></div>
                  <div><p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Date</p><p>{formatDateTime(selected.created_at)}</p></div>
                  <div><p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Payment</p><p>{selected.payment_method} · {selected.payment_status}</p></div>
                  <div><p className="text-xs uppercase tracking-widest mb-1">Total</p><p className="font-display text-xl">{formatCurrency(selected.total)}</p></div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest mb-2">Update Status</p>
                  <div className="flex flex-wrap gap-2">
                    {statuses.map(s => (
                      <button key={s} onClick={() => updateStatus(selected.id, s)} className={`px-3 py-1 text-xs uppercase tracking-wider border ${selected.status === s ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-secondary'}`}>{s.replace(/_/g, ' ')}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest mb-2">Items ({selected.items?.length || 0})</p>
                  <div className="space-y-2">
                    {(selected.items || []).map((it: any) => (
                      <div key={it.id} className="flex gap-3 p-3 border">
                        <div className="w-12 h-16 bg-secondary overflow-hidden">{it.product_image && <img src={it.product_image} className="w-full h-full object-cover" />}</div>
                        <div className="flex-1"><p className="text-sm font-medium">{it.product_name}</p><p className="text-xs text-muted-foreground">Qty {it.quantity}</p></div>
                        <p className="text-sm">{formatCurrency(it.total_price)}</p>
                      </div>
                    ))}
                  </div>
                </div>
                {selected.shipping_address && (
                  <div>
                    <p className="text-xs uppercase tracking-widest mb-2">Shipping Address</p>
                    <div className="text-sm bg-secondary p-4">
                      <p className="font-medium">{selected.shipping_address.full_name}</p>
                      <p>{selected.shipping_address.address_line1}, {selected.shipping_address.city}, {selected.shipping_address.state} {selected.shipping_address.pincode}</p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}