'use client';

import { useUser } from '@/hooks/use-user';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { ProductCard } from '@/components/product/product-card';
import { Skeleton } from '@/components/ui/skeleton';

export default function WishlistPage() {
  const { user } = useUser();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    createClient().from('wishlists').select('product:products(*, category:categories(*))').eq('user_id', user.id)
      .then(({ data }) => { setProducts((data || []).map((w: any) => w.product).filter(Boolean)); setLoading(false); });
  }, [user]);

  if (loading) return <div className="container mx-auto p-12"><Skeleton className="h-64 w-full" /></div>;

  return (
    <div className="container mx-auto px-4 md:px-8 lg:px-16 py-12 min-h-screen">
      <h1 className="font-display text-4xl md:text-5xl mb-8">My Wishlist ({products.length})</h1>
      {products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground mb-6">Your wishlist is empty.</p>
          <Link href="/shop" className="btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </div>
  );
}