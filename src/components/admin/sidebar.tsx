'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, FolderTree, Layers, ShoppingCart, Users, Tag, Truck, Settings, FileText, Brain, MessageSquare, LogOut, Palette } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useSettings } from '@/hooks/use-settings';

const links = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/collections', label: 'Collections', icon: Layers },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/coupons', label: 'Coupons', icon: Tag },
  { href: '/admin/inventory', label: 'Inventory', icon: Truck },
  { href: '/admin/content', label: 'Content', icon: FileText },
  { href: '/admin/ai', label: 'AI Assistant', icon: Brain },
  { href: '/admin/support', label: 'Support', icon: MessageSquare },
  { href: '/admin/settings', label: 'Branding & Settings', icon: Settings },
];

export function AdminSidebar({ admin }: { admin: any }) {
  const pathname = usePathname();
  const router = useRouter();
  const { settings } = useSettings();
  const brandName = settings?.brand_name || 'Admin';
  const brandLogo = settings?.brand_logo;

  const handleLogout = async () => {
    await createClient().auth.signOut();
    router.push('/admin/login');
  };

  return (
    <aside className="w-64 bg-primary text-primary-foreground min-h-screen flex flex-col">
      <div className="p-6 border-b border-primary-foreground/10">
        <Link href="/admin" className="block">
          {brandLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brandLogo} alt={brandName} className="h-8 brightness-0 invert" />
          ) : (
            <h2 className="font-display text-2xl tracking-[0.2em]">{brandName.toUpperCase()}</h2>
          )}
          <p className="text-[10px] uppercase tracking-widest opacity-70 mt-1 flex items-center gap-1">
            <Palette className="w-3 h-3" /> Admin Panel
          </p>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {links.map(l => {
          const isActive = pathname === l.href || (l.href !== '/admin' && pathname.startsWith(l.href));
          return (
            <Link key={l.href} href={l.href} className={cn('flex items-center gap-3 px-3 py-2.5 text-sm transition-colors', isActive ? 'bg-primary-foreground text-primary' : 'hover:bg-primary-foreground/10')}>
              <l.icon className="w-4 h-4" /> {l.label}
              {isActive && <motion.div layoutId="active" className="ml-auto w-1 h-4 bg-gold-500" />}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-primary-foreground/10">
        <div className="mb-3 px-3 py-2 text-xs">
          <p className="font-medium truncate">{admin?.full_name}</p>
          <p className="opacity-70 capitalize">{admin?.role}</p>
        </div>
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-primary-foreground/10 transition-colors">
          <LogOut className="w-4 h-4" /> Logout
        </button>
        <Link href="/" className="block text-center mt-2 text-[10px] uppercase tracking-widest opacity-50 hover:opacity-100">View Store</Link>
      </div>
    </aside>
  );
}