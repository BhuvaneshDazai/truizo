'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { useSettings } from '@/hooks/use-settings';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { settings } = useSettings();
  const brandName = settings?.brand_name || 'Admin';
  const brandLogo = settings?.brand_logo;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) { setLoading(false); return toast.error(authError.message); }

    const { data: admin } = await supabase.from('admins').select('*').eq('id', authData.user.id).eq('is_active', true).single();
    setLoading(false);
    if (!admin) {
      await supabase.auth.signOut();
      return toast.error('Access denied — admin role required');
    }
    toast.success(`Welcome, ${admin.full_name}`);
    router.push('/admin');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-secondary">
      <div className="w-full max-w-md bg-background p-12 shadow-sm">
        <Link href="/" className="block mb-8 text-center">
          {brandLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brandLogo} alt={brandName} className="h-10 mx-auto" />
          ) : (
            <h1 className="font-display text-3xl tracking-[0.3em]">{brandName.toUpperCase()}</h1>
          )}
          <p className="text-xs uppercase tracking-widest text-muted-foreground mt-2">Admin Panel</p>
        </Link>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-widest mb-2 block">Email</label>
            <Input type="email" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest mb-2 block">Password</label>
            <Input type="password" required value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
          </Button>
        </form>
      </div>
    </div>
  );
}