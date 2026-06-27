'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { Search, User, Heart, ShoppingBag, Menu, X } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { SearchBar } from '@/components/search/search-bar';
import { MobileMenu } from './mobile-menu';
import { motion, AnimatePresence } from 'framer-motion';
import type { WebsiteSettings } from '@/lib/database.types';
import type { BrandingValues } from '@/lib/branding';

interface Props {
  settings: WebsiteSettings | null;
  branding: BrandingValues;
}

export function Header({ settings, branding }: Props) {
  const cartCount = useCartStore((s) => s.items.reduce((acc, i) => acc + i.quantity, 0));
  const wishlistCount = useCartStore((s) => s.wishlist.length);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-primary text-primary-foreground text-xs tracking-widest uppercase py-2 overflow-hidden">
        <div className="marquee-track animate-marquee">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="flex items-center gap-12">
              <span>Free shipping on orders above ₹999</span>
              <span>•</span>
              <span>Use code WELCOME10 for 10% off</span>
              <span>•</span>
              <span>{settings?.brand_tagline || branding.tagline}</span>
              <span>•</span>
            </span>
          ))}
        </div>
      </div>

      <header className={`sticky top-0 z-40 w-full transition-all duration-300 ${scrolled ? 'bg-background/95 backdrop-blur-md border-b' : 'bg-background'}`}>
        <div className="container mx-auto px-4 md:px-8 lg:px-16">
          <div className="flex items-center justify-between h-20">
            {/* Left nav */}
            <nav className="hidden lg:flex items-center gap-8 flex-1">
              <Link href="/shop" className="nav-link">Shop All</Link>
              <Link href="/collections" className="nav-link">Collections</Link>
              <Link href="/categories/jackets" className="nav-link">Jackets</Link>
            </nav>

            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
              {branding.logoUrl ? (
                <Image src={branding.logoUrl} alt={branding.name} width={160} height={48} className="h-10 md:h-12 w-auto" priority />
              ) : (
                <h1 className="font-display text-3xl tracking-[0.2em] uppercase">
                  {branding.name}
                </h1>
              )}
            </Link>

            {/* Right actions */}
            <div className="flex items-center gap-4 flex-1 justify-end">
              <button onClick={() => setSearchOpen(true)} className="p-2 hover:bg-secondary transition-colors" aria-label="Search">
                <Search className="w-5 h-5" />
              </button>
              <Link href="/account" className="hidden md:block p-2 hover:bg-secondary transition-colors" aria-label="Account">
                <User className="w-5 h-5" />
              </Link>
              <Link href="/wishlist" className="relative p-2 hover:bg-secondary transition-colors" aria-label="Wishlist">
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-[10px] flex items-center justify-center rounded-full">{wishlistCount}</span>
                )}
              </Link>
              <button onClick={() => useCartStore.getState().setOpen(true)} className="relative p-2 hover:bg-secondary transition-colors" aria-label="Cart">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <motion.span key={cartCount} initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-[10px] flex items-center justify-center rounded-full">{cartCount}</motion.span>
                )}
              </button>
              <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2" aria-label="Menu">
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {searchOpen && (
          <SearchBar onClose={() => setSearchOpen(false)} />
        )}
      </AnimatePresence>

      <MobileMenu open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
}