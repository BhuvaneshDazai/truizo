'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export function PromotionalBanners() {
  const banners = [
    { title: 'Premium Jackets', subtitle: 'The Edit', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=1200', link: '/categories/jackets' },
    { title: 'Hoodies & More', subtitle: 'New Season', image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=1200', link: '/categories/hoodies' },
    { title: 'Premium Tees', subtitle: 'Essentials', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1200', link: '/categories/t-shirts' },
  ];

  return (
    <section className="py-12 md:py-20">
      <div className="container mx-auto px-4 md:px-8 lg:px-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {banners.map((b, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.1 }}>
              <Link href={b.link} className="group block relative aspect-[4/5] overflow-hidden bg-secondary">
                <img src={b.image} alt={b.title} className="w-full h-full object-cover img-hover-zoom" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <p className="text-xs uppercase tracking-widest opacity-80 mb-2">{b.subtitle}</p>
                  <h3 className="font-display text-2xl md:text-3xl mb-3">{b.title}</h3>
                  <span className="inline-flex items-center gap-2 text-xs uppercase tracking-widest group-hover:gap-3 transition-all">
                    Shop Now <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}