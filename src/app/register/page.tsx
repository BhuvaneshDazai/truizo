'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email, password, options: { data: { full_name: fullName, phone }, emailRedirectTo: `${window.location.origin}/account` }
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success('Account created — check your email to verify');
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <h1 className="font-display text-4xl mb-2">Create Account</h1>
        <p className="text-muted-foreground mb-8">Already have one? <Link href="/login" className="text-primary underline">Sign in</Link></p>
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-widest mb-2 block">Full Name</label>
            <Input required value={fullName} onChange={e => setFullName(e.target.value)} />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest mb-2 block">Email</label>
            <Input type="email" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest mb-2 block">Phone (optional)</label>
            <Input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest mb-2 block">Password</label>
            <Input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</> : 'Create Account'}
          </Button>
        </form>
      </div>
    </div>
  );
}