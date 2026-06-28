import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { getProducts } from '@/lib/actions';
import { ProductCard } from '@/components/product/product-card';
import { ProductFilters } from '@/components/product/product-filters';
import { SortSelect } from '@/components/product/sort-select';
import { createClient } from '@/lib/supabase/server';

interface Props {
  params: { slug: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

export async function generateMetadata({ params }: Props) {
  return { title: params.slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const supabase = await createClient();
  const { data: category } = await supabase.from('categories').select('*').eq('slug', params.slug).eq('is_active', true).single();
  if (!category) return notFound();

  const sortBy = (searchParams.sort as any) || 'newest';
  const minPrice = searchParams.minPrice ? Number(searchParams.minPrice) : undefined;
  const maxPrice = searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined;
  const sizes = searchParams.sizes ? (Array.isArray(searchParams.sizes) ? searchParams.sizes : searchParams.sizes.split(',')) : [];
  const colors = searchParams.colors ? (Array.isArray(searchParams.colors) ? searchParams.colors : searchParams.colors.split(',')) : [];

  const products: any[] = await getProducts({
    categoryId: category.id,
    sortBy,
    minPrice, maxPrice,
    sizes, colors,
  });

  return (
    <div className="min-h-screen">
      {/* Banner */}
      <section className="relative h-[40vh] min-h-[300px] overflow-hidden bg-secondary">
        {category.banner_url && <img src={category.banner_url} alt={category.name} className="w-full h-full object-cover" />}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center text-center text-white px-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] mb-3 opacity-80">Collection</p>
            <h1 className="font-display text-5xl md:text-7xl">{category.name}</h1>
            {category.description && <p className="mt-4 opacity-90 max-w-xl mx-auto">{category.description}</p>}
          </div>
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 md:px-8 lg:px-16 py-6">
        <nav className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/shop" className="hover:text-foreground">Shop</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground">{category.name}</span>
        </nav>
      </div>

      <div className="container mx-auto px-4 md:px-8 lg:px-16 pb-20">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Filters - sidebar */}
          <aside className="lg:w-64 flex-shrink-0">
            <ProductFilters categories={[category]} sizes={[...new Set(products.flatMap((p: any) => p.sizes || []))].filter(Boolean) as string[]} colors={[...new Set(products.flatMap((p: any) => ((p.colors as any[]) || []).map((c: any) => c.name)))].filter(Boolean) as string[]} />
          </aside>

          {/* Products */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-8 pb-4 border-b">
              <p className="text-sm text-muted-foreground">{products.length} products</p>
              <SortSelect />
            </div>
            {products.length === 0 ? (
              <div className="py-20 text-center">
                <h3 className="font-display text-3xl mb-4">No products found</h3>
                <p className="text-muted-foreground">Try adjusting your filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {products.map((p: any, i: number) => <ProductCard key={p.id} product={p} index={i} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}