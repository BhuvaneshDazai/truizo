'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { searchProducts } from '@/lib/actions';
import { formatCurrency } from '@/lib/utils';

export function SearchBar({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  useEffect(() => {
    if (query.length < 2) { setResults([]); return; }
    setLoading(true);
    const t = setTimeout(async () => {
      const data = await searchProducts(query);
      setResults(data);
      setLoading(false);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/70 backdrop-blur-md z-50" />
      <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -50, opacity: 0 }} className="fixed top-0 left-0 right-0 z-50 bg-background shadow-2xl">
        <div className="container mx-auto px-4 md:px-8 py-6">
          <div className="flex items-center gap-4">
            <Search className="w-6 h-6 text-muted-foreground" />
            <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for products, categories..." className="flex-1 text-2xl md:text-4xl font-display bg-transparent focus:outline-none placeholder:text-muted-foreground/50" />
            <button onClick={onClose} className="p-2"><X className="w-6 h-6" /></button>
          </div>

          {query.length >= 2 && (
            <div className="mt-8 max-h-[60vh] overflow-y-auto">
              {loading ? (
                <p className="text-sm text-muted-foreground py-12 text-center">Searching...</p>
              ) : results.length === 0 ? (
                <p className="text-sm text-muted-foreground py-12 text-center">No results for "{query}"</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {results.map((p) => (
                    <Link key={p.id} href={`/products/${p.slug}`} onClick={onClose} className="flex gap-4 p-3 hover:bg-secondary transition-colors">
                      <div className="w-16 aspect-square bg-secondary flex-shrink-0 overflow-hidden">
                        {p.images?.[0] && <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-display text-sm line-clamp-2">{p.name}</h4>
                        <p className="text-sm mt-1">{formatCurrency(p.price)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
}