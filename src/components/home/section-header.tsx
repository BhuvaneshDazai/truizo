'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SectionHeader({ eyebrow, title, subtitle, link, dark, center = true }: { eyebrow?: string; title: string; subtitle?: string; link?: { href: string; label: string }; dark?: boolean; center?: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className={cn('flex flex-col gap-4', center && 'text-center items-center')}>
      {eyebrow && <span className={cn('text-xs uppercase tracking-[0.3em]', dark ? 'text-gold-300' : 'text-gold-600')}>{eyebrow}</span>}
      <h2 className={cn('font-display text-4xl md:text-6xl leading-[1.05] tracking-tight text-balance', dark && 'text-primary-foreground')}>{title}</h2>
      {subtitle && <p className={cn('text-base max-w-2xl', dark ? 'text-primary-foreground/80' : 'text-muted-foreground')}>{subtitle}</p>}
      {link && (
        <Link href={link.href} className={cn('inline-flex items-center gap-2 mt-2 text-sm uppercase tracking-widest hover:gap-3 transition-all', dark && 'text-primary-foreground')}>
          {link.label} <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </motion.div>
  );
}