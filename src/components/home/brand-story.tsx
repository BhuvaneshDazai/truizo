'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function BrandStorySection({ story }: { story: any }) {
  if (!story || !story.title) return null;
  const stats = story.stats || [];

  return (
    <section className="py-20 md:py-32">
      <div className="container mx-auto px-4 md:px-8 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <motion.div initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="relative aspect-[4/5] overflow-hidden bg-secondary">
            <img src={story.image} alt={story.image_alt || story.title} className="w-full h-full object-cover" />
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <p className="text-xs uppercase tracking-[0.3em] text-gold-600 mb-4">{story.subtitle}</p>
            <h2 className="font-display text-5xl md:text-7xl leading-[0.95] mb-8 text-balance">{story.title}</h2>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-10 max-w-lg">{story.description}</p>
            {stats.length > 0 && (
              <div className="grid grid-cols-3 gap-6 mb-10 pb-10 border-b">
                {stats.map((s: any, i: number) => (
                  <div key={i}>
                    <div className="font-display text-3xl md:text-4xl">{s.value}</div>
                    <div className="text-xs uppercase tracking-widest text-muted-foreground mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            )}
            <Link href="/about" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 text-sm uppercase tracking-widest hover:bg-gold-600 transition-colors">
              Our Story <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}