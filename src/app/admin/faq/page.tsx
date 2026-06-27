'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

export default function AdminFAQ() {
  return (
    <div>
      <div className="mb-8"><h1 className="font-display text-4xl mb-2">FAQ Manager</h1><p className="text-muted-foreground">Manage FAQ categories and questions</p></div>
      <FAQCategoryAdmin />
      <FAQAdmin />
    </div>
  );
}

function FAQCategoryAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const load = () => createClient().from('faq_categories').select('*').order('display_order').then(({ data }) => setItems(data || []));
  useEffect(() => { load(); }, []);

  const save = async (form: any) => {
    let error;
    if (editing?.id) ({ error } = await createClient().from('faq_categories').update(form).eq('id', editing.id));
    else ({ error } = await createClient().from('faq_categories').insert(form));
    if (error) return toast.error(error.message);
    toast.success('Saved'); setOpen(false); setEditing(null); load();
  };

  return (
    <div className="bg-background border p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl">Categories</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" onClick={() => setEditing(null)}><Plus className="w-4 h-4" /> Add</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editing?.id ? 'Edit' : 'New'} Category</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); save(new FormData(e.currentTarget).entries ? Object.fromEntries(new FormData(e.currentTarget)) : {}); }} className="space-y-4">
              <Input name="name" placeholder="Category name" required defaultValue={editing?.name} />
              <Input name="display_order" type="number" placeholder="Order" defaultValue={editing?.display_order || 0} />
              <Button type="submit">Save</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map(c => (
          <div key={c.id} className="px-3 py-1.5 bg-secondary text-sm flex items-center gap-2">{c.name}
            <button onClick={() => { setEditing(c); setOpen(true); }} className="hover:text-primary"><Edit className="w-3 h-3" /></button>
            <button onClick={async () => { await createClient().from('faq_categories').delete().eq('id', c.id); load(); }} className="hover:text-destructive"><Trash2 className="w-3 h-3" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function FAQAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);

  const load = async () => {
    const supabase = createClient();
    const [f, c] = await Promise.all([supabase.from('faq').select('*, category:faq_categories(name)').order('display_order'), supabase.from('faq_categories').select('*')]);
    setItems(f.data || []);
    setCategories(c.data || []);
  };
  useEffect(() => { load(); }, []);

  const save = async (form: any) => {
    let error;
    if (editing?.id) ({ error } = await createClient().from('faq').update(form).eq('id', editing.id));
    else ({ error } = await createClient().from('faq').insert(form));
    if (error) return toast.error(error.message);
    toast.success('Saved'); setOpen(false); setEditing(null); load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl">Questions</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button onClick={() => setEditing(null)}><Plus className="w-4 h-4" /> Add Question</Button></DialogTrigger>
          <DialogContent className="max-w-xl">
            <DialogHeader><DialogTitle>{editing?.id ? 'Edit' : 'New'} FAQ</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); const data = Object.fromEntries(new FormData(e.currentTarget)) as any; data.display_order = parseInt(data.display_order) || 0; save(data); }} className="space-y-4">
              <select name="category_id" defaultValue={editing?.category_id || ''} className="w-full h-12 border bg-background px-3 text-sm">
                <option value="">— No Category —</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <Input name="question" placeholder="Question *" required defaultValue={editing?.question} />
              <Textarea name="answer" placeholder="Answer *" rows={5} required defaultValue={editing?.answer} />
              <Input name="display_order" type="number" placeholder="Order" defaultValue={editing?.display_order || 0} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={editing?.is_active !== false} /> Active</label>
              <Button type="submit">Save</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="bg-background border divide-y">
        {items.map(f => (
          <div key={f.id} className="p-4 flex items-start gap-4">
            <div className="flex-1">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">{f.category?.name || 'Uncategorized'}</p>
              <p className="font-medium mt-1">{f.question}</p>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{f.answer}</p>
            </div>
            <div className="flex gap-1">
              <button onClick={() => { setEditing(f); setOpen(true); }} className="p-2 hover:bg-secondary"><Edit className="w-4 h-4" /></button>
              <button onClick={async () => { await createClient().from('faq').delete().eq('id', f.id); load(); }} className="p-2 hover:bg-destructive hover:text-white"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}