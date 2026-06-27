'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

export default function AdminCoupons() {
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const load = () => createClient().from('coupons').select('*').order('created_at', { ascending: false }).then(({ data }) => setItems(data || []));
  useEffect(() => { load(); }, []);

  const save = async (form: any) => {
    const supabase = createClient();
    const payload = {
      ...form,
      code: form.code.toUpperCase(),
      discount_value: parseFloat(form.discount_value) || 0,
      min_order_amount: parseFloat(form.min_order_amount) || 0,
      max_discount_amount: form.max_discount_amount ? parseFloat(form.max_discount_amount) : null,
      usage_limit: form.usage_limit ? parseInt(form.usage_limit) : null,
      usage_per_user: parseInt(form.usage_per_user) || 1,
    };
    let error;
    if (editing?.id) ({ error } = await supabase.from('coupons').update(payload).eq('id', editing.id));
    else ({ error } = await supabase.from('coupons').insert(payload));
    if (error) return toast.error(error.message);
    toast.success('Saved'); setOpen(false); setEditing(null); load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this coupon?')) return;
    await createClient().from('coupons').delete().eq('id', id);
    toast.success('Deleted'); load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="font-display text-4xl mb-2">Coupons</h1><p className="text-muted-foreground">{items.length} total</p></div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button onClick={() => setEditing(null)}><Plus className="w-4 h-4" /> Add Coupon</Button></DialogTrigger>
          <DialogContent className="max-w-xl">
            <DialogHeader><DialogTitle>{editing?.id ? 'Edit Coupon' : 'New Coupon'}</DialogTitle></DialogHeader>
            <CouponForm coupon={editing} onSave={save} onCancel={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(c => (
          <div key={c.id} className="bg-background border p-6">
            <div className="flex items-start justify-between mb-3">
              <div><p className="font-display text-2xl tracking-wider">{c.code}</p><p className="text-sm text-muted-foreground">{c.name}</p></div>
              <div className="flex gap-1">
                <button onClick={() => { setEditing(c); setOpen(true); }} className="p-2 hover:bg-secondary"><Edit className="w-4 h-4" /></button>
                <button onClick={() => remove(c.id)} className="p-2 hover:bg-destructive hover:text-white"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
            <p className="text-sm mb-3">{c.description}</p>
            <div className="flex items-baseline gap-2 mb-3">
              <span className="font-display text-2xl text-gold-600">{c.discount_type === 'percentage' ? `${c.discount_value}%` : `₹${c.discount_value}`}</span>
              <span className="text-xs text-muted-foreground">OFF</span>
            </div>
            <div className="text-xs space-y-1 text-muted-foreground">
              <p>Min order: ₹{c.min_order_amount}</p>
              <p>Used: {c.usage_count} / {c.usage_limit || '∞'}</p>
              {c.expires_at && <p>Expires: {new Date(c.expires_at).toLocaleDateString('en-IN')}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CouponForm({ coupon, onSave, onCancel }: any) {
  const [form, setForm] = useState<any>({ code: '', name: '', description: '', discount_type: 'percentage', discount_value: '', min_order_amount: 0, max_discount_amount: '', usage_limit: '', usage_per_user: 1, is_active: true, ...coupon });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Code *</label><Input required value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="WELCOME10" /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Name *</label><Input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
      </div>
      <div><label className="text-xs uppercase tracking-widest mb-1 block">Description</label><Textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
      <div className="grid grid-cols-3 gap-4">
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Type</label>
          <select value={form.discount_type} onChange={e => setForm({ ...form, discount_type: e.target.value })} className="w-full h-12 border bg-background px-3 text-sm"><option value="percentage">Percentage</option><option value="fixed_amount">Fixed Amount</option></select>
        </div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Value *</label><Input type="number" required step="0.01" value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })} /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Max Discount</label><Input type="number" value={form.max_discount_amount} onChange={e => setForm({ ...form, max_discount_amount: e.target.value })} /></div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Min Order</label><Input type="number" value={form.min_order_amount} onChange={e => setForm({ ...form, min_order_amount: e.target.value })} /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Usage Limit</label><Input type="number" value={form.usage_limit} onChange={e => setForm({ ...form, usage_limit: e.target.value })} placeholder="Unlimited" /></div>
        <div><label className="text-xs uppercase tracking-widest mb-1 block">Per User</label><Input type="number" value={form.usage_per_user} onChange={e => setForm({ ...form, usage_per_user: e.target.value })} /></div>
      </div>
      <div><label className="text-xs uppercase tracking-widest mb-1 block">Expires</label><Input type="datetime-local" value={form.expires_at?.slice(0, 16)} onChange={e => setForm({ ...form, expires_at: e.target.value })} /></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
      <div className="flex gap-2 pt-2"><Button type="submit">Save</Button><Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button></div>
    </form>
  );
}