'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ZoomIn, ChevronLeft, ChevronRight, Play } from 'lucide-react';

export function ProductGallery({ images, videos, name }: { images: string[]; videos?: string[]; name: string }) {
  const media = [...(videos || []).map(v => ({ type: 'video', src: v })), ...(images || []).map(i => ({ type: 'image', src: i }))];
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const mainRef = useRef<HTMLDivElement>(null);

  const active = media[activeIdx];

  const handleMove = (e: React.MouseEvent) => {
    if (!mainRef.current) return;
    const rect = mainRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPosition({ x, y });
  };

  if (media.length === 0) return <div className="aspect-[3/4] bg-secondary" />;

  return (
    <div className="space-y-4">
      <div ref={mainRef} className="relative aspect-[3/4] overflow-hidden bg-secondary group cursor-zoom-in" onClick={() => setZoomed(true)} onMouseMove={handleMove}>
        <AnimatePresence mode="wait">
          <motion.div key={activeIdx} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute inset-0">
            {active.type === 'video' ? (
              <video src={active.src} className="w-full h-full object-cover" controls muted loop playsInline />
            ) : (
              <div className="w-full h-full transition-transform duration-300" style={{ backgroundImage: `url(${active.src})`, backgroundSize: zoomed ? '180%' : '100%', backgroundPosition: `${position.x}% ${position.y}%` }} />
            )}
          </motion.div>
        </AnimatePresence>
        <div className="absolute top-4 right-4 w-10 h-10 bg-background/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <ZoomIn className="w-5 h-5" />
        </div>
        {active.type === 'video' && (
          <div className="absolute top-4 left-4 bg-primary text-primary-foreground px-3 py-1 text-xs uppercase tracking-widest flex items-center gap-1">
            <Play className="w-3 h-3" /> Video
          </div>
        )}
        {media.length > 1 && (
          <>
            <button onClick={(e) => { e.stopPropagation(); setActiveIdx((i) => (i - 1 + media.length) % media.length); }} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-background/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Previous">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); setActiveIdx((i) => (i + 1) % media.length); }} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-background/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Next">
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {media.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {media.map((m, i) => (
            <button key={i} onClick={() => setActiveIdx(i)} className={`relative aspect-square overflow-hidden bg-secondary ${activeIdx === i ? 'ring-2 ring-primary' : ''}`}>
              {m.type === 'video' ? (
                <div className="w-full h-full bg-black flex items-center justify-center">
                  <video src={m.src} className="w-full h-full object-cover opacity-70" muted />
                  <Play className="absolute w-6 h-6 text-white" />
                </div>
              ) : (
                <img src={m.src} alt="" className="w-full h-full object-cover" loading="lazy" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}