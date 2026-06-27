import { createClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/utils';
import { TrendingUp, ShoppingBag, Users, Package } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const supabase = await createClient();
  const [orders, products, customers, tickets] = await Promise.all([
    supabase.from('orders').select('*'),
    supabase.from('products').select('id, total_stock, low_stock_threshold', { count: 'exact' }),
    supabase.from('users').select('id', { count: 'exact', head: true }),
    supabase.from('support_tickets').select('id', { count: 'exact', head: true }).eq('status', 'open'),
  ]);

  const totalRevenue = (orders.data || []).filter(o => o.payment_status === 'paid').reduce((acc, o) => acc + (o.total || 0), 0);
  const orderCount = orders.data?.length || 0;
  const pendingOrders = (orders.data || []).filter(o => ['pending', 'confirmed', 'processing'].includes(o.status)).length;
  const lowStock = (products.data || []).filter((p: any) => p.total_stock <= p.low_stock_threshold).length;

  const stats = [
    { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: TrendingUp, color: 'text-green-600' },
    { label: 'Total Orders', value: orderCount, icon: ShoppingBag, color: 'text-blue-600' },
    { label: 'Customers', value: customers.count || 0, icon: Users, color: 'text-purple-600' },
    { label: 'Low Stock', value: lowStock, icon: Package, color: 'text-orange-600' },
  ];

  // Recent orders
  const { data: recentOrders } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(8);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-4xl mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your store</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(s => (
          <div key={s.label} className="bg-background p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">{s.label}</p>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className="font-display text-3xl">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-background p-6">
          <h2 className="font-display text-xl mb-4">Recent Orders</h2>
          <div className="space-y-3">
            {(recentOrders || []).map(o => (
              <div key={o.id} className="flex items-center justify-between py-3 border-b last:border-0">
                <div>
                  <p className="font-medium">#{o.order_number}</p>
                  <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString('en-IN')} · {o.email}</p>
                </div>
                <div className="text-right">
                  <p className="font-display">{formatCurrency(o.total)}</p>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">{o.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-background p-6">
          <h2 className="font-display text-xl mb-4">Open Tickets</h2>
          <p className="font-display text-5xl mb-2">{tickets.count || 0}</p>
          <p className="text-sm text-muted-foreground mb-6">Support requests awaiting response</p>
          <a href="/admin/support" className="text-sm text-primary underline">View all →</a>
        </div>
      </div>
    </div>
  );
}