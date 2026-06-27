'use client';

import { useUser } from '@/hooks/use-user';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Trash2, Plus } from 'lucide-react';

export default function AddressesPage() {
  const { user } = useUser();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ full_name: '', phone: '', address_line1: '', address_line2: '', city: '', state: '', pincode: '', address_type: 'home', is_default: false });

  const load = () => {
    if (!user) return;
    createClient().from('addresses').select('*').eq('user_id', user.id).order('is_default', { ascending: false }).then(({ data }) => setAddresses(data || []));
  };

  useEffect(() => { load(); }, [user]);

  const save = async () => {
    if (!user) return;
    if (!form.full_name || !form.phone || !form.address_line1 || !form.city || !form.state || !form.pincode) return toast.error('Fill all required fields');
    const supabase = createClient();
    if (form.is_default) await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id);
    const { error } = await supabase.from('addresses').insert({ ...form, user_id: user.id });
    if (error) toast.error(error.message);
    else { toast.success('Address saved'); setShowForm(false); setForm({ full_name: '', phone: '', address_line1: '', address_line2: '', city: '', state: '', pincode: '', address_type: 'home', is_default: false }); load(); }
  };

  const remove = async (id: string) => {
    await createClient().from('addresses').delete().eq('id', id);
    toast.success('Address removed'); load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-4xl">Addresses</h1>
        <Button onClick={() => setShowForm(!showForm)}><Plus className="w-4 h-4" /> Add New</Button>
      </div>

      {showForm && (
        <div className="mb-8 p-6 border space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input placeholder="Full name *" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
            <Input placeholder="Phone *" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
          <Input placeholder="Address line 1 *" value={form.address_line1} onChange={e => setForm({ ...form, address_line1: e.target.value })} />
          <Input placeholder="Address line 2 (optional)" value={form.address_line2} onChange={e => setForm({ ...form, address_line2: e.target.value })} />
          <div className="grid grid-cols-3 gap-4">
            <Input placeholder="City *" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
            <Input placeholder="State *" value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} />
            <Input placeholder="Pincode *" value={form.pincode} onChange={e => setForm({ ...form, pincode: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.is_default} onChange={e => setForm({ ...form, is_default: e.target.checked })} />
            Set as default address
          </label>
          <div className="flex gap-2"><Button onClick={save}>Save</Button><Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button></div>
        </div>
      )}

      {addresses.length === 0 ? (
        <p className="text-muted-foreground">No saved addresses yet.</p>
      ) : (
        <div className="space-y-4">
          {addresses.map(a => (
            <div key={a.id} className="p-6 border">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs uppercase tracking-widest">{a.address_type}</span>
                    {a.is_default && <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5">Default</span>}
                  </div>
                  <p className="font-medium">{a.full_name}</p>
                  <p className="text-sm text-muted-foreground">{a.address_line1}{a.address_line2 && `, ${a.address_line2}`}</p>
                  <p className="text-sm text-muted-foreground">{a.city}, {a.state} {a.pincode}</p>
                  <p className="text-sm text-muted-foreground">Phone: {a.phone}</p>
                </div>
                <button onClick={() => remove(a.id)} className="text-destructive p-2"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}