'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Package, MapPin, Heart, LogOut, ChevronRight } from 'lucide-react';
import { useUser } from '@/hooks/use-user';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '@/lib/utils';

const links = [
  { href: '/account', label: 'Profile', icon: User },
  { href: '/account/orders', label: 'Orders', icon: Package },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin },
  { href: '/wishlist', label: 'Wishlist', icon: Heart },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();
  const [stats, setStats] = useState({ orders: 0, addresses: 0 });

  useEffect(() => {
    if (!loading && !user) router.push('/login?redirect=/account');
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      const supabase = createClient();
      Promise.all([
        supabase.from('orders').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('addresses').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      ]).then(([o, a]) => setStats({ orders: o.count || 0, addresses: a.count || 0 }));
    }
  }, [user]);

  if (loading || !user) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  const handleLogout = async () => {
    await createClient().auth.signOut();
    toast.success('Logged out');
    router.push('/');
  };

  return (
    <div className="container mx-auto px-4 md:px-8 lg:px-16 py-12 min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-12">
        <aside className="space-y-2">
          <div className="p-4 bg-secondary mb-6">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Welcome</p>
            <p className="font-display text-xl mt-1">{user.full_name || user.email.split('@')[0]}</p>
          </div>
          {links.map(l => (
            <Link key={l.href} href={l.href} className="flex items-center justify-between p-3 hover:bg-secondary transition-colors">
              <span className="flex items-center gap-3"><l.icon className="w-4 h-4" /> {l.label}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          ))}
          <button onClick={handleLogout} className="w-full flex items-center gap-3 p-3 text-destructive hover:bg-secondary transition-colors">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
}