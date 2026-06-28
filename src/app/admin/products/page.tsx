'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';
import { slugify, formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    const supabase = createClient();
    const [p, c] = await Promise.all([
      supabase.from('products').select('*, category:categories(name)').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('name'),
    ]);
    setProducts(p.data || []);
    setCategories(c.data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async (form: any) => {
    const supabase = createClient();
    const payload = {
      ...form,
      slug: form.slug || slugify(form.name),
      price: parseFloat(form.price) || 0,
      compare_at_price: form.compare_at_price ? parseFloat(form.compare_at_price) : null,
      tax_rate: parseFloat(form.tax_rate) || 0,
      images: typeof form.images === 'string' ? form.images.split('\n').map((s: string) => s.trim()).filter(Boolean) : form.images,
      videos: typeof form.videos === 'string' ? form.videos.split('\n').map((s: string) => s.trim()).filter(Boolean) : form.videos,
      sizes: typeof form.sizes === 'string' ? form.sizes.split(',').map((s: string) => s.trim()).filter(Boolean) : form.sizes,
      colors: typeof form.colors === 'string' ? form.colors.split('\n').filter(Boolean).map((c: string) => {
        const [name, hex] = c.split(':');
        return { name: name.trim(), hex: hex?.trim() || '#000000' };
      }) : form.colors,
      tags: typeof form.tags === 'string' ? form.tags.split(',').map((s: string) => s.trim()).filter(Boolean) : form.tags,
    };

    let error;
    if (editing?.id) {
      ({ error } = await supabase.from('products').update(payload).eq('id', editing.id));
    } else {
      ({ error } = await supabase.from('products').insert(payload));
    }
    if (error) return toast.error(error.message);
    toast.success(editing?.id ? 'Product updated' : 'Product created');
    setOpen(false); setEditing(null); load();
  };

  const toggleActive = async (p: any) => {
    await createClient().from('products').update({ is_active: !p.is_active }).eq('id', p.id);
    toast.success(p.is_active ? 'Hidden from store' : 'Visible in store');
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    await createClient().from('products').delete().eq('id', id);
    toast.success('Deleted'); load();
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-4xl mb-2">Products</h1>
          <p className="text-muted-foreground">{products.length} total</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditing(null)}><Plus className="w-4 h-4" /> Add Product</Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editing?.id ? 'Edit Product' : 'New Product'}</DialogTitle></DialogHeader>
            <ProductForm product={editing} categories={categories} onSave={save} onCancel={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-6">
        <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="bg-background border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-xs uppercase tracking-widest">
              <tr>
                <th className="px-4 py-3 text-left">Product</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-center">Stock</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">Loading...</td></tr> :
              filtered.length === 0 ? <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No products</td></tr> :
              filtered.map(p => (
                <tr key={p.id} className="border-t hover:bg-secondary/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-secondary overflow-hidden flex-shrink-0">
                        {p.images?.[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium line-clamp-1">{p.name}</p>
                        <p className="text-xs text-muted-foreground">/{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{p.category?.name || '—'}</td>
                  <td className="px-4 py-3 text-right font-display">{formatCurrency(p.price)}</td>
                  <td className="px-4 py-3 text-center">{p.total_stock}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block px-2 py-1 text-xs ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-secondary text-muted-foreground'}`}>
                      {p.is_active ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => toggleActive(p)} className="p-2 hover:bg-secondary"><Eye className="w-4 h-4" /></button>
                      <button onClick={() => { setEditing(p); setOpen(true); }} className="p-2 hover:bg-secondary"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => remove(p.id)} className="p-2 hover:bg-destructive hover:text-white"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ProductForm({ product, categories, onSave, onCancel }: any) {
  // Build a starting form, then merge any incoming product data on top so we
  // can later coerce list-shaped fields into their editable string form.
  const base: Record<string, unknown> = {
    name: '', slug: '', short_description: '', description: '', price: '', compare_at_price: '',
    category_id: '', sku: '', images: '', videos: '', sizes: '', colors: '', tags: '',
    material: '', care_instructions: '', brand: '',
    is_active: true, is_featured: false, is_new_arrival: false, is_best_seller: false, is_trending: false,
    tax_rate: 0, total_stock: 0, low_stock_threshold: 5,
  };
  const merged: Record<string, unknown> = { ...base, ...(product || {}) };
  // Coerce list-shaped fields into editable strings.
  merged.images = product?.images?.join('\n') || '';
  merged.videos = product?.videos?.join('\n') || '';
  merged.sizes = product?.sizes?.join(', ') || '';
  merged.colors = Array.isArray(product?.colors)
    ? product.colors.map((c: any) => `${c.name}:${c.hex}`).join('\n')
    : '';
  merged.tags = product?.tags?.join(', ') || '';

  const [form, setForm] = useState<any>(merged);

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Name *</label><Input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value, slug: form.slug || slugify(e.target.value) })} /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Slug</label><Input value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Price (₹) *</label><Input type="number" step="0.01" required value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Compare Price</label><Input type="number" step="0.01" value={form.compare_at_price} onChange={e => setForm({ ...form, compare_at_price: e.target.value })} /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">SKU</label><Input value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Brand</label><Input value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Category</label>
          <select value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })} className="w-full h-12 border bg-background px-3 text-sm">
            <option value="">— None —</option>
            {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Stock</label><Input type="number" value={form.total_stock} onChange={e => setForm({ ...form, total_stock: e.target.value })} /></div>
      </div>
      <div><label className="text-xs uppercase tracking-widest mb-1 block">Short Description</label><Textarea rows={2} value={form.short_description} onChange={e => setForm({ ...form, short_description: e.target.value })} /></div>
      <div><label className="text-xs uppercase tracking-widest mb-1 block">Description (HTML allowed)</label><Textarea rows={5} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Image URLs (one per line)</label><Textarea rows={4} value={form.images} onChange={e => setForm({ ...form, images: e.target.value })} placeholder="https://..." /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Video URLs (one per line)</label><Textarea rows={4} value={form.videos} onChange={e => setForm({ ...form, videos: e.target.value })} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Sizes (comma-separated)</label><Input value={form.sizes} onChange={e => setForm({ ...form, sizes: e.target.value })} placeholder="S, M, L, XL" /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Tags (comma-separated)</label><Input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} /></div>
      </div>
      <div><label className="text-xs uppercase tracking-widest mb-1 block">Colors (Name:Hex per line)</label><Textarea rows={3} value={form.colors} onChange={e => setForm({ ...form, colors: e.target.value })} placeholder={"Midnight Black:#0a0a0a\nCamel:#a67c52"} /></div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Material</label><Input value={form.material} onChange={e => setForm({ ...form, material: e.target.value })} /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Care Instructions</label><Input value={form.care_instructions} onChange={e => setForm({ ...form, care_instructions: e.target.value })} /></div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
        {['is_active', 'is_featured', 'is_new_arrival', 'is_best_seller', 'is_trending'].map(k => (
          <label key={k} className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={!!form[k]} onChange={e => setForm({ ...form, [k]: e.target.checked })} />
            {k.replace(/is_/, '').replace(/_/g, ' ')}
          </label>
        ))}
      </div>
      <div className="flex gap-2 pt-4"><Button type="submit">Save Product</Button><Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button></div>
    </form>
  );
}