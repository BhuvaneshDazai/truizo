'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { HeroSlide } from '@/lib/database.types';

export function HeroBanner({ slides }: { slides: HeroSlide[] }) {
  const activeSlides = slides.filter(s => s.is_active !== false);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const interval = setInterval(() => setCurrent((c) => (c + 1) % activeSlides.length), 6000);
    return () => clearInterval(interval);
  }, [activeSlides.length]);

  if (activeSlides.length === 0) return null;
  const slide = activeSlides[current];
  const alignment = slide.alignment || 'left';

  return (
    <section className="relative h-screen min-h-[700px] w-full overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        <motion.div key={current} initial={{ scale: 1.1, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-0">
          <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/40" />
        </motion.div>
      </AnimatePresence>

      <div className={`relative h-full container-padding flex items-center ${alignment === 'center' ? 'justify-center text-center' : alignment === 'right' ? 'justify-end text-right' : 'justify-start text-left'}`}>
        <AnimatePresence mode="wait">
          <motion.div key={current} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.8, delay: 0.3 }} className="max-w-2xl text-white">
            {slide.subtitle && (
              <motion.p initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="text-xs uppercase tracking-[0.3em] mb-4 text-gold-300">
                {slide.subtitle}
              </motion.p>
            )}
            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl leading-[0.95] mb-6 text-balance">{slide.title}</h1>
            {slide.description && <p className="text-base md:text-lg opacity-90 mb-10 max-w-lg">{slide.description}</p>}
            {slide.cta_text && (
              <Link href={slide.cta_link || '/shop'} className="inline-flex items-center gap-2 bg-white text-black px-8 py-4 text-sm uppercase tracking-widest hover:bg-gold-300 transition-colors group">
                {slide.cta_text}
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Indicators */}
      {activeSlides.length > 1 && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-10">
          {activeSlides.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)} className={`h-px transition-all ${i === current ? 'w-12 bg-white' : 'w-6 bg-white/40'}`} aria-label={`Slide ${i + 1}`} />
          ))}
        </div>
      )}

      {/* Scroll indicator */}
      <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }} className="absolute bottom-8 right-8 hidden md:flex flex-col items-center gap-2 text-white text-[10px] uppercase tracking-widest">
        <span>Scroll</span>
        <div className="w-px h-12 bg-white/40" />
      </motion.div>
    </section>
  );
}