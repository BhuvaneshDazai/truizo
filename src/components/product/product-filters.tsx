'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { X } from 'lucide-react';

export function ProductFilters({ categories, sizes, colors }: { categories: any[]; sizes: string[]; colors: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value); else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  };

  const toggleArrayParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const existing = params.get(key)?.split(',').filter(Boolean) || [];
    const updated = existing.includes(value) ? existing.filter(v => v !== value) : [...existing, value];
    if (updated.length) params.set(key, updated.join(',')); else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  };

  const clearAll = () => router.push(pathname);

  const activeCount = Array.from(searchParams.entries()).filter(([k]) => k !== 'sort').length;

  const FiltersContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg tracking-widest uppercase">Filters</h3>
        {activeCount > 0 && <button onClick={clearAll} className="text-xs text-muted-foreground underline hover:text-foreground">Clear all</button>}
      </div>

      <Accordion type="multiple" defaultValue={['category', 'price', 'size', 'color']}>
        {categories.length > 1 && (
          <AccordionItem value="category">
            <AccordionTrigger>Category</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pt-2">
                {categories.map((c) => (
                  <button key={c.id} onClick={() => router.push(`/categories/${c.slug}`)} className="block w-full text-left text-sm py-1 hover:text-gold-600 transition-colors">{c.name}</button>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
        <AccordionItem value="price">
          <AccordionTrigger>Price</AccordionTrigger>
          <AccordionContent>
            <div className="flex gap-2 pt-2">
              <Input type="number" placeholder="Min" defaultValue={searchParams.get('minPrice') || ''} onBlur={(e) => updateParam('minPrice', e.target.value)} className="h-9" />
              <Input type="number" placeholder="Max" defaultValue={searchParams.get('maxPrice') || ''} onBlur={(e) => updateParam('maxPrice', e.target.value)} className="h-9" />
            </div>
          </AccordionContent>
        </AccordionItem>
        {sizes.length > 0 && (
          <AccordionItem value="size">
            <AccordionTrigger>Size</AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-3 gap-2 pt-2">
                {sizes.map(s => {
                  const active = searchParams.get('sizes')?.split(',').includes(s);
                  return (
                    <button key={s} onClick={() => toggleArrayParam('sizes', s)} className={`text-xs border h-9 uppercase tracking-wider transition-colors ${active ? 'bg-primary text-primary-foreground border-primary' : 'hover:border-primary'}`}>{s}</button>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
        {colors.length > 0 && (
          <AccordionItem value="color">
            <AccordionTrigger>Color</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pt-2">
                {colors.map(c => {
                  const active = searchParams.get('colors')?.split(',').includes(c);
                  return (
                    <button key={c} onClick={() => toggleArrayParam('colors', c)} className="flex items-center gap-2 text-sm w-full">
                      <span className={`w-4 h-4 border ${active ? 'border-primary ring-1 ring-primary ring-offset-1' : 'border-border'}`} style={{ background: c.toLowerCase() }} />
                      <span>{c}</span>
                    </button>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:block sticky top-28">{FiltersContent}</div>
      {/* Mobile trigger */}
      <div className="lg:hidden mb-6 flex items-center justify-between">
        <Button variant="outline" onClick={() => setOpen(true)}>Filters {activeCount > 0 && `(${activeCount})`}</Button>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Tap to filter</p>
      </div>
      {/* Mobile sheet */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/60" onClick={() => setOpen(false)}>
          <div className="absolute right-0 top-0 h-full w-80 max-w-full bg-background p-6 overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between mb-6">
              <h3 className="font-display text-2xl">Filters</h3>
              <button onClick={() => setOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            {FiltersContent}
            <Button className="w-full mt-8" onClick={() => setOpen(false)}>Apply</Button>
          </div>
        </div>
      )}
    </>
  );
}