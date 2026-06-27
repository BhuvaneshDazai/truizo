'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, TrendingDown, History } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/supabase/client';

export default function AdminInventory() {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');

  useEffect(() => {
    createClient().from('products').select('id, name, sku, total_stock, low_stock_threshold, price, images').order('total_stock', { ascending: true })
      .then(({ data }) => setProducts(data || []));
  }, []);

  const filtered = products.filter(p => {
    if (filter === 'out' && p.total_stock > 0) return false;
    if (filter === 'low' && (p.total_stock === 0 || p.total_stock > p.low_stock_threshold)) return false;
    return p.name.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div>
      <h1 className="font-display text-4xl mb-8">Inventory</h1>
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="flex-1" />
        <div className="flex gap-2">
          <button onClick={() => setFilter('all')} className={`px-4 py-2 text-xs uppercase tracking-widest ${filter === 'all' ? 'bg-primary text-primary-foreground' : 'border'}`}>All</button>
          <button onClick={() => setFilter('low')} className={`px-4 py-2 text-xs uppercase tracking-widest ${filter === 'low' ? 'bg-primary text-primary-foreground' : 'border'}`}>Low Stock</button>
          <button onClick={() => setFilter('out')} className={`px-4 py-2 text-xs uppercase tracking-widest ${filter === 'out' ? 'bg-primary text-primary-foreground' : 'border'}`}>Out of Stock</button>
        </div>
      </div>

      <div className="bg-background border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase tracking-widest"><tr>
            <th className="px-4 py-3 text-left">Product</th><th className="px-4 py-3 text-left">SKU</th>
            <th className="px-4 py-3 text-center">Stock</th><th className="px-4 py-3 text-center">Threshold</th><th className="px-4 py-3 text-center">Status</th>
          </tr></thead>
          <tbody>
            {filtered.length === 0 ? <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">No products</td></tr> :
            filtered.map(p => (
              <tr key={p.id} className="border-t">
                <td className="px-4 py-3"><div className="flex items-center gap-3"><div className="w-10 h-12 bg-secondary overflow-hidden">{p.images?.[0] && <img src={p.images[0]} className="w-full h-full object-cover" />}</div><p className="font-medium line-clamp-1">{p.name}</p></div></td>
                <td className="px-4 py-3 text-xs">{p.sku || '—'}</td>
                <td className="px-4 py-3 text-center font-display text-lg">{p.total_stock}</td>
                <td className="px-4 py-3 text-center text-xs">{p.low_stock_threshold}</td>
                <td className="px-4 py-3 text-center">
                  {p.total_stock === 0 ? <Badge variant="destructive">Out of Stock</Badge> :
                   p.total_stock <= p.low_stock_threshold ? <Badge variant="gold"><AlertTriangle className="w-3 h-3 mr-1 inline" /> Low</Badge> :
                   <Badge>OK</Badge>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}