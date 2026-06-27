'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Heart, Eye } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { formatCurrency, calculateDiscount } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import type { Product } from '@/lib/database.types';
import toast from 'react-hot-toast';

export function ProductCard({ product, index = 0 }: { product: any; index?: number }) {
  const { wishlist, toggleWishlist, addItem } = useCartStore();
  const inWishlist = wishlist.includes(product.id);
  const discount = calculateDiscount(product.price, product.compare_at_price);

  const quickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const colors = (product.colors as any[]) || [];
    const sizes = product.sizes || [];
    const variant = product.variants?.find((v: any) => v.stock_quantity > 0);
    if (!variant && colors.length === 0 && sizes.length === 0) {
      addItem({
        id: `${product.id}-default`,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        image: product.images?.[0] || '',
        price: product.price,
        quantity: 1,
      });
    } else if (variant) {
      addItem({
        id: `${product.id}-${variant.id}`,
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        slug: product.slug,
        image: product.images?.[0] || '',
        price: product.price + (variant.price_adjustment || 0),
        size: variant.size,
        colorName: variant.color_name,
        colorHex: variant.color_hex,
        quantity: 1,
        maxStock: variant.stock_quantity,
      });
    } else {
      toast.error('Please select options');
      return;
    }
    toast.success('Added to bag');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.6, delay: index * 0.05 }} className="group">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="card-product relative">
          <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
            <img src={product.images?.[0] || '/placeholder.jpg'} alt={product.name} className="w-full h-full object-cover img-hover-zoom" loading="lazy" />
            {product.images?.[1] && <img src={product.images[1]} alt="" className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500" />}

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              {discount > 0 && <Badge variant="gold">-{discount}%</Badge>}
              {product.is_new_arrival && <Badge>New</Badge>}
            </div>

            {/* Actions */}
            <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product.id); toast.success(inWishlist ? 'Removed from wishlist' : 'Added to wishlist'); }} className="w-9 h-9 bg-background flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Wishlist">
                <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Quick add */}
            <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
              <button onClick={quickAdd} className="w-full bg-primary text-primary-foreground py-3 text-xs uppercase tracking-widest hover:bg-primary/90 transition-colors">Quick Add</button>
            </div>
          </div>

          <div className="pt-4 pb-2">
            {product.category?.name && <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">{product.category.name}</p>}
            <h3 className="font-display text-base tracking-tight line-clamp-2 group-hover:underline">{product.name}</h3>
            <div className="mt-2 flex items-center gap-2">
              <span className="font-display text-base">{formatCurrency(product.price)}</span>
              {product.compare_at_price && product.compare_at_price > product.price && (
                <span className="text-sm text-muted-foreground line-through">{formatCurrency(product.compare_at_price)}</span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}