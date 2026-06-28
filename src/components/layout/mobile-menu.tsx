'use client';

import Link from 'next/link';
import { motion, AnimatePresence } 
from 'framer-motion';
interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const links = [
    { href: '/shop', label: 'Shop All' },
    { href: '/collections', label: 'Collections' },
    { href: '/categories/jackets', label: 'Jackets' },
    { href: '/categories/hoodies', label: 'Hoodies' },
    { href: '/categories/t-shirts', label: 'T-Shirts' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.4 }} className="fixed top-0 right-0 h-full w-full max-w-md bg-background z-50 p-8 overflow-y-auto">
            <div className="flex items-center justify-between mb-12">
              <h2 className="font-display text-3xl tracking-[0.2em] uppercase">Menu</h2>
              <button onClick={onClose}>
                X className="w-6 h-6" /</button>
            </div>
            <nav className="space-y-6">
              {links.map((l) => (
  <Link
    key={l.href}
    href={l.href}
    onClick={onClose}
    className="block text-3xl"
  >
    {l.label}
  </Link>
))}
            </nav>
            <div className="mt-12 pt-8 border-t space-y-3 text-sm text-muted-foreground">
              <Link href="/account" onClick={onClose} className="block hover:text-foreground">My Account</Link>
              <Link href="/wishlist" onClick={onClose} className="block hover:text-foreground">Wishlist</Link>
              <Link href="/account/orders" onClick={onClose} className="block hover:text-foreground">Orders</Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
