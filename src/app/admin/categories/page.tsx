'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';
import { slugify } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminCategories() {
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const load = () => createClient().from('categories').select('*').order('display_order').then(({ data }) => setItems(data || []));
  useEffect(() => { load(); }, []);

  const save = async (form: any) => {
    const supabase = createClient();
    const payload = { ...form, slug: form.slug || slugify(form.name) };
    let error;
    if (editing?.id) ({ error } = await supabase.from('categories').update(payload).eq('id', editing.id));
    else ({ error } = await supabase.from('categories').insert(payload));
    if (error) return toast.error(error.message);
    toast.success('Saved'); setOpen(false); setEditing(null); load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this category? Products in this category will be unlinked.')) return;
    await createClient().from('categories').delete().eq('id', id);
    toast.success('Deleted'); load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="font-display text-4xl mb-2">Categories</h1><p className="text-muted-foreground">{items.length} total</p></div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button onClick={() => setEditing(null)}><Plus className="w-4 h-4" /> Add Category</Button></DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>{editing?.id ? 'Edit Category' : 'New Category'}</DialogTitle></DialogHeader>
            <CategoryForm category={editing} onSave={save} onCancel={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(c => (
          <div key={c.id} className="bg-background border">
            <div className="aspect-video bg-secondary overflow-hidden">
              {(c.image_url || c.banner_url) && <img src={c.banner_url || c.image_url} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display text-lg">{c.name}</h3>
                <div className="flex gap-1">
                  <button onClick={() => { setEditing(c); setOpen(true); }} className="p-2 hover:bg-secondary"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => remove(c.id)} className="p-2 hover:bg-destructive hover:text-white"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">{c.description || 'No description'}</p>
              <div className="flex gap-2 mt-3">
                {c.is_active && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5">Active</span>}
                {c.is_featured && <span className="text-xs bg-gold-100 text-gold-700 px-2 py-0.5">Featured</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CategoryForm({ category, onSave, onCancel }: any) {
  const [form, setForm] = useState<any>({ name: '', slug: '', description: '', image_url: '', banner_url: '', display_order: 0, is_active: true, is_featured: false, ...category });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Name *</label><Input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value, slug: form.slug || slugify(e.target.value) })} /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Slug</label><Input value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} /></div>
      </div>
      <div><label className="text-xs uppercase tracking-widest mb-1 block">Description</label><Textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Image URL</label><Input value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Banner URL</label><Input value={form.banner_url} onChange={e => setForm({ ...form, banner_url: e.target.value })} /></div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Display Order</label><Input type="number" value={form.display_order} onChange={e => setForm({ ...form, display_order: parseInt(e.target.value) || 0 })} /></div>
        <label className="flex items-center gap-2 text-sm pt-6"><input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
        <label className="flex items-center gap-2 text-sm pt-6"><input type="checkbox" checked={form.is_featured} onChange={e => setForm({ ...form, is_featured: e.target.checked })} /> Featured</label>
      </div>
      <div className="flex gap-2 pt-2"><Button type="submit">Save</Button><Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button></div>
    </form>
  );
}