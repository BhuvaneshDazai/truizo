'use client';

import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';

export function CartDrawer() {
  const { items, isOpen, setOpen, updateQuantity, removeItem } = useCartStore();

  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
          <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="fixed top-0 right-0 h-full w-full max-w-md bg-background z-50 flex flex-col">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="font-display text-2xl tracking-widest uppercase">Your Bag ({items.length})</h2>
              <button onClick={() => setOpen(false)} className="p-2 hover:bg-secondary rounded-sm" aria-label="Close"><X className="w-5 h-5" /></button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                <ShoppingBag className="w-16 h-16 mb-6 text-muted-foreground" strokeWidth={1} />
                <h3 className="font-display text-2xl mb-3">Your bag is empty</h3>
                <p className="text-sm text-muted-foreground mb-8">Discover our collection of premium pieces.</p>
                <Button onClick={() => setOpen(false)} asChild><Link href="/shop">Continue Shopping</Link></Button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {items.map((item) => (
                    <motion.div key={item.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 100 }} className="flex gap-4 pb-6 border-b">
                      <Link href={`/products/${item.slug}`} onClick={() => setOpen(false)} className="relative w-24 aspect-[3/4] bg-secondary flex-shrink-0 overflow-hidden">
                        {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                      </Link>
                      <div className="flex-1 flex flex-col">
                        <div className="flex justify-between">
                          <Link href={`/products/${item.slug}`} onClick={() => setOpen(false)} className="font-display text-base tracking-tight hover:underline">{item.name}</Link>
                          <button onClick={() => removeItem(item.id)} className="p-1 hover:bg-secondary rounded-sm" aria-label="Remove"><Trash2 className="w-4 h-4 text-muted-foreground" /></button>
                        </div>
                        {(item.size || item.colorName) && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.size && <span>Size: {item.size}</span>}
                            {item.size && item.colorName && <span> · </span>}
                            {item.colorName && <span>Color: {item.colorName}</span>}
                          </p>
                        )}
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center border">
                            <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center hover:bg-secondary" aria-label="Decrease"><Minus className="w-3 h-3" /></button>
                            <span className="w-10 text-center text-sm">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center hover:bg-secondary" aria-label="Increase"><Plus className="w-3 h-3" /></button>
                          </div>
                          <span className="font-display text-base">{formatCurrency(item.price * item.quantity)}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <div className="border-t p-6 space-y-4">
                  <div className="flex justify-between text-base">
                    <span className="font-display tracking-widest uppercase">Subtotal</span>
                    <span className="font-display text-lg">{formatCurrency(subtotal)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Shipping & taxes calculated at checkout.</p>
                  <Button asChild size="lg" className="w-full"><Link href="/checkout" onClick={() => setOpen(false)}>Proceed to Checkout</Link></Button>
                  <button onClick={() => setOpen(false)} className="w-full text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors py-2">Continue Shopping</button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}