'use client';

import { useEffect, useState } from 'react';
import { Search, Mail, Phone } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [ordersByUser, setOrdersByUser] = useState<Record<string, any>>({});

  useEffect(() => {
    createClient().from('users').select('*').order('created_at', { ascending: false })
      .then(async ({ data }) => {
        setCustomers(data || []);
        const { data: orders } = await createClient().from('orders').select('user_id, total').eq('payment_status', 'paid');
        const map: Record<string, any> = {};
        (orders || []).forEach((o: any) => {
          if (!o.user_id) return;
          if (!map[o.user_id]) map[o.user_id] = { count: 0, total: 0 };
          map[o.user_id].count++;
          map[o.user_id].total += o.total;
        });
        setOrdersByUser(map);
      });
  }, []);

  const filtered = customers.filter(c => [c.email, c.full_name, c.phone].some(f => f?.toLowerCase().includes(search.toLowerCase())));

  return (
    <div>
      <h1 className="font-display text-4xl mb-8">Customers ({customers.length})</h1>
      <div className="relative mb-6"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" /></div>
      <div className="bg-background border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase tracking-widest"><tr>
            <th className="px-4 py-3 text-left">Customer</th><th className="px-4 py-3 text-left">Phone</th>
            <th className="px-4 py-3 text-center">Orders</th><th className="px-4 py-3 text-right">Lifetime Value</th><th className="px-4 py-3 text-right">Joined</th>
          </tr></thead>
          <tbody>
            {filtered.length === 0 ? <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">No customers</td></tr> :
            filtered.map(c => {
              const stats = ordersByUser[c.id] || { count: 0, total: 0 };
              return (
                <tr key={c.id} className="border-t">
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">{c.avatar_url ? <img src={c.avatar_url} className="w-full h-full rounded-full object-cover" /> : <span className="text-sm font-medium">{c.full_name?.[0] || c.email[0].toUpperCase()}</span>}</div><div><p className="font-medium">{c.full_name || '—'}</p><p className="text-xs text-muted-foreground">{c.email}</p></div></div></td>
                  <td className="px-4 py-3">{c.phone || '—'}</td>
                  <td className="px-4 py-3 text-center">{stats.count}</td>
                  <td className="px-4 py-3 text-right font-display">{formatCurrency(stats.total)}</td>
                  <td className="px-4 py-3 text-right text-xs">{formatDate(c.created_at)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}