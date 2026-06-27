import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, ArrowRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { ProductCard } from '@/components/product/product-card';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  return { title: params.slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) };
}

export default async function CollectionPage({ params }: { params: { slug: string } }) {
  const supabase = await createClient();
  const { data: collection } = await supabase.from('collections').select('*').eq('slug', params.slug).eq('is_active', true).single();
  if (!collection) return notFound();

  const { data: links } = await supabase.from('product_collections').select('product:products(*, category:categories(*))').eq('collection_id', collection.id);
  const products = (links || []).map((l: any) => l.product).filter(Boolean);

  return (
    <div className="min-h-screen">
      <section className="relative h-[50vh] min-h-[400px] overflow-hidden bg-secondary">
        {(collection.banner_url || collection.image_url) && (
          <img src={collection.banner_url || collection.image_url} alt={collection.name} className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center text-center text-white px-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] mb-3 opacity-80">{collection.collection_type} collection</p>
            <h1 className="font-display text-5xl md:text-7xl mb-4">{collection.name}</h1>
            {collection.description && <p className="opacity-90 max-w-xl mx-auto">{collection.description}</p>}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 md:px-8 lg:px-16 py-6">
        <nav className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/collections" className="hover:text-foreground">Collections</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground">{collection.name}</span>
        </nav>
      </div>

      <div className="container mx-auto px-4 md:px-8 lg:px-16 pb-20">
        <p className="text-sm text-muted-foreground mb-8 pb-4 border-b">{products.length} products</p>
        {products.length === 0 ? (
          <div className="py-20 text-center">
            <h3 className="font-display text-3xl mb-4">No products yet</h3>
            <p className="text-muted-foreground">Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((p: any, i: number) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </div>
    </div>
  );
}