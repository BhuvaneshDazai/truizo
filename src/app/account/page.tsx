'use client';

import { useUser } from '@/hooks/use-user';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

export default function AccountProfilePage() {
  const { user } = useUser();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) { setFullName(user.full_name || ''); setPhone(user.phone || ''); }
  }, [user]);

  const save = async () => {
    if (!user) return;
    setLoading(true);
    const { error } = await createClient().from('users').update({ full_name: fullName, phone }).eq('id', user.id);
    setLoading(false);
    if (error) toast.error(error.message);
    else toast.success('Profile updated');
  };

  return (
    <div>
      <h1 className="font-display text-4xl mb-8">Profile</h1>
      <div className="space-y-6 max-w-md">
        <div>
          <label className="text-xs uppercase tracking-widest mb-2 block">Full Name</label>
          <Input value={fullName} onChange={e => setFullName(e.target.value)} />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest mb-2 block">Email</label>
          <Input value={user?.email || ''} disabled />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest mb-2 block">Phone</label>
          <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" />
        </div>
        <Button onClick={save} disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</Button>
      </div>
    </div>
  );
}