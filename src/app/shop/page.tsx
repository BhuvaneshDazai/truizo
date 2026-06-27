import { getCategories, getProducts } from '@/lib/actions';
import { ProductCard } from '@/components/product/product-card';
import { ProductFilters } from '@/components/product/product-filters';
import { SortSelect } from '@/components/product/sort-select';
import { SectionHeader } from '@/components/home/section-header';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface Props {
  searchParams: { [key: string]: string | string[] | undefined };
}

export const metadata = { title: 'Shop All' };

export default async function ShopPage({ searchParams }: Props) {
  const sortBy = (searchParams.sort as any) || 'newest';
  const minPrice = searchParams.minPrice ? Number(searchParams.minPrice) : undefined;
  const maxPrice = searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined;
  const sizes = searchParams.sizes ? (Array.isArray(searchParams.sizes) ? searchParams.sizes : searchParams.sizes.split(',')) : [];
  const colors = searchParams.colors ? (Array.isArray(searchParams.colors) ? searchParams.colors : searchParams.colors.split(',')) : [];
  const categorySlug = searchParams.category as string | undefined;

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ sortBy: sortBy as any, minPrice, maxPrice, sizes, colors, categorySlug }),
  ]);

  const allSizes = [...new Set(products.flatMap(p => p.sizes || []))].filter(Boolean);
  const allColors = [...new Set(products.flatMap(p => (p.colors as any[])?.map(c => c.name) || []))].filter(Boolean);

  return (
    <div className="min-h-screen">
      <section className="py-20 md:py-28 container-padding text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-gold-600 mb-4">Browse</p>
        <h1 className="font-display text-5xl md:text-7xl">Shop All</h1>
      </section>

      <div className="container mx-auto px-4 md:px-8 lg:px-16 pb-20">
        <div className="flex flex-col lg:flex-row gap-12">
          <aside className="lg:w-64 flex-shrink-0">
            <ProductFilters categories={categories} sizes={allSizes} colors={allColors} />
          </aside>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-8 pb-4 border-b">
              <p className="text-sm text-muted-foreground">{products.length} products</p>
              <SortSelect />
            </div>
            {products.length === 0 ? (
              <div className="py-20 text-center">
                <h3 className="font-display text-3xl mb-4">No products found</h3>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}