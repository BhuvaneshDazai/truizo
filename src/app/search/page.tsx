import Link from 'next/link';
import { getProducts } from '@/lib/actions';
import { ProductCard } from '@/components/product/product-card';

interface Props { searchParams: { q?: string } }
export const metadata = { title: 'Search' };

export default async function SearchPage({ searchParams }: Props) {
  const q = (searchParams.q || '').trim();
  const products = q.length >= 2 ? await getProducts({ search: q, limit: 50 }) : [];

  return (
    <div className="container mx-auto px-4 md:px-8 lg:px-16 py-12 min-h-screen">
      <h1 className="font-display text-4xl md:text-5xl mb-8">Search Results</h1>
      <p className="text-muted-foreground mb-8">{q ? `${products.length} results for "${q}"` : 'Enter a search query'}</p>
      {products.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </div>
  );
}