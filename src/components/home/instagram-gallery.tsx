'use client';

import { motion } from 'framer-motion';
import { Instagram } from 'lucide-react';
import { SectionHeader } from './section-header';
import type { WebsiteSettings } from '@/lib/database.types';
import type { BrandingValues } from '@/lib/branding';

interface Props {
  images: string[];
  settings: WebsiteSettings | null;
  branding: BrandingValues;
}

export function InstagramGallery({ images, settings, branding }: Props) {
  const fallback = [
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600',
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600',
    'https://images.unsplash.com/photo-1485518882345-15568b007407?w=600',
    'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600',
    'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600',
    'https://images.unsplash.com/photo-1551232864-3f0890e580d9?w=600',
  ];
  const display = (images && images.length >= 6) ? images : fallback;

  const handle = branding.instagramHandle || settings?.social_instagram?.match(/instagram\.com\/([^/?]+)/)?.[1] || '';
  const handleDisplay = handle ? (handle.startsWith('@') ? handle : `@${handle}`) : '';
  const profileUrl = settings?.social_instagram || (handle ? `https://instagram.com/${handle.replace('@', '')}` : '#');

  return (
    <section className="py-20 md:py-32">
      <div className="container mx-auto px-4 md:px-8 lg:px-16">
        <SectionHeader eyebrow={<><Instagram className="inline w-4 h-4 mr-1" /> {handleDisplay || 'Instagram'}</> as any} title="Follow Our World" subtitle="Join us on Instagram for daily inspiration." link={{ href: profileUrl, label: 'Follow' }} />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 mt-12">
          {display.slice(0, 6).map((img, i) => (
            <motion.a key={i} href={profileUrl} target="_blank" rel="noopener noreferrer" initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.05 }} className="group block relative aspect-square overflow-hidden">
              <img src={img} alt="" className="w-full h-full object-cover img-hover-zoom" loading="lazy" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <Instagram className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}