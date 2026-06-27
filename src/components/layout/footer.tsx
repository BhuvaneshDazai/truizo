'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Instagram, Youtube, Twitter, Facebook, Mail, Phone, MapPin } from 'lucide-react';
import type { WebsiteSettings } from '@/lib/database.types';
import type { BrandingValues } from '@/lib/branding';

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
              <button onClick={onClose}><X className="w-6 h-6" /></button>
            </div>
            <nav className="space-y-6">
              {links.map((l) => (
                <Link key={l.href} href={l.href} onClick={onClose} className="block text-3xl font-display tracking-tight hover:text-gold-500 transition-colors">{l.label}</Link>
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

interface FooterProps {
  settings: WebsiteSettings | null;
  branding: BrandingValues;
}

export function Footer({ settings, branding }: FooterProps) {
  const socials = [
    { icon: Instagram, href: settings?.social_instagram, label: 'Instagram' },
    { icon: Facebook, href: settings?.social_facebook, label: 'Facebook' },
    { icon: Twitter, href: settings?.social_twitter, label: 'Twitter' },
    { icon: Youtube, href: settings?.social_youtube, label: 'YouTube' },
  ].filter((s) => s.href);

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 md:px-8 lg:px-16 py-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="md:col-span-2">
            {branding.footerLogoUrl ? (
              <Image src={branding.footerLogoUrl} alt={branding.name} width={200} height={64} className="h-14 md:h-16 w-auto mb-6 brightness-0 invert" />
            ) : (
              <h2 className="font-display text-5xl tracking-[0.2em] uppercase mb-6">{branding.name}</h2>
            )}
            <p className="text-sm opacity-80 max-w-md mb-8">{branding.tagline} — premium menswear born in India, designed for the world.</p>
            <div className="flex gap-4">
              {socials.map((s) => (
                <a key={s.label} href={s.href!} target="_blank" rel="noopener noreferrer" className="w-10 h-10 border border-current flex items-center justify-center hover:bg-primary-foreground hover:text-primary transition-colors" aria-label={s.label}>
                  <s.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-xs uppercase tracking-widest mb-6 opacity-70">Shop</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/shop" className="hover:text-gold-300 transition-colors">All Products</Link></li>
              <li><Link href="/collections/new-arrivals" className="hover:text-gold-300 transition-colors">New Arrivals</Link></li>
              <li><Link href="/collections/best-sellers" className="hover:text-gold-300 transition-colors">Best Sellers</Link></li>
              <li><Link href="/categories/jackets" className="hover:text-gold-300 transition-colors">Jackets</Link></li>
              <li><Link href="/categories/hoodies" className="hover:text-gold-300 transition-colors">Hoodies</Link></li>
              <li><Link href="/categories/t-shirts" className="hover:text-gold-300 transition-colors">T-Shirts</Link></li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3 className="text-xs uppercase tracking-widest mb-6 opacity-70">Help</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/contact" className="hover:text-gold-300 transition-colors">Contact Us</Link></li>
              <li><Link href="/faq" className="hover:text-gold-300 transition-colors">FAQ</Link></li>
              <li><Link href="/shipping-policy" className="hover:text-gold-300 transition-colors">Shipping</Link></li>
              <li><Link href="/return-policy" className="hover:text-gold-300 transition-colors">Returns</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-gold-300 transition-colors">Privacy</Link></li>
              <li><Link href="/terms" className="hover:text-gold-300 transition-colors">Terms</Link></li>
            </ul>
          </div>
        </div>

        {/* Contact */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8 border-t border-primary-foreground/10">
          {settings?.email_primary && (
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 opacity-70" />
              <a href={`mailto:${settings.email_primary}`} className="text-sm hover:text-gold-300 transition-colors">{settings.email_primary}</a>
            </div>
          )}
          {settings?.phone_primary && (
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 opacity-70" />
              <a href={`tel:${settings.phone_primary}`} className="text-sm hover:text-gold-300 transition-colors">{settings.phone_primary}</a>
            </div>
          )}
          {settings?.business_address && (
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 opacity-70" />
              <span className="text-sm">{settings.business_address}</span>
            </div>
          )}
        </div>

        <div className="pt-8 border-t border-primary-foreground/10 flex flex-col md:flex-row justify-between items-center gap-4 text-xs opacity-60">
          <p>{branding.copyrightText}</p>
          <p>Crafted with care in India</p>
        </div>
      </div>
    </footer>
  );
}