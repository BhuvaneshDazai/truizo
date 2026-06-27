'use client';

import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import Link from 'next/link';

export function ReviewCard({ review, index = 0 }: { review: any; index?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: index * 0.1 }} className="bg-background p-8 border h-full flex flex-col">
      <div className="flex gap-1 mb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-gold-500 text-gold-500' : 'text-muted'}`} />
        ))}
      </div>
      {review.title && <h4 className="font-display text-lg mb-3">{review.title}</h4>}
      <p className="text-sm text-muted-foreground leading-relaxed flex-1">{review.comment}</p>
      <div className="mt-6 pt-6 border-t flex items-center justify-between">
        <div>
          <p className="font-medium text-sm">{review.user?.full_name || 'Anonymous'}</p>
          {review.product && (
            <Link href={`/products/${review.product.slug}`} className="text-xs text-muted-foreground hover:text-foreground mt-1 inline-block">
              on {review.product.name}
            </Link>
          )}
        </div>
        <span className="text-xs text-muted-foreground uppercase tracking-wider">Verified</span>
      </div>
    </motion.div>
  );
}