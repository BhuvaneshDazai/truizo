import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { getProductBySlug, getProducts } from '@/lib/actions';
import { ProductGallery } from '@/components/product/product-gallery';
import { ProductInfo } from '@/components/product/product-info';
import { ProductCard } from '@/components/product/product-card';
import { ReviewsSection } from '@/components/product/reviews-section';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: 'Product Not Found' };
  return {
    title: product.seo_title || product.name,
    description: product.seo_description || product.short_description,
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) return notFound();

  const related = await getProducts({
    categoryId: product.category_id || undefined,
    limit: 4,
  });
  const relatedFiltered = related.filter(p => p.id !== product.id).slice(0, 4);

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 md:px-8 lg:px-16 py-6">
        <nav className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-3 h-3" />
          {product.category && (
            <>
              <Link href={`/categories/${product.category.slug}`} className="hover:text-foreground">{product.category.name}</Link>
              <ChevronRight className="w-3 h-3" />
            </>
          )}
          <span className="text-foreground line-clamp-1">{product.name}</span>
        </nav>
      </div>

      <div className="container mx-auto px-4 md:px-8 lg:px-16 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          <ProductGallery images={product.images || []} videos={product.videos || []} name={product.name} />
          <ProductInfo product={product} />
        </div>
      </div>

      {/* Description */}
      {product.description && (
        <section className="border-t py-16">
          <div className="container mx-auto px-4 md:px-8 lg:px-16 max-w-4xl">
            <h2 className="font-display text-3xl mb-6">Details</h2>
            <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: product.description }} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12 pt-8 border-t">
              {product.material && <div><p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Material</p><p className="text-sm">{product.material}</p></div>}
              {product.care_instructions && <div><p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Care</p><p className="text-sm">{product.care_instructions}</p></div>}
              {product.brand && <div><p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Brand</p><p className="text-sm">{product.brand}</p></div>}
              <div><p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">SKU</p><p className="text-sm">{product.sku || product.id.slice(0, 8)}</p></div>
            </div>
          </div>
        </section>
      )}

      {/* Reviews */}
      <ReviewsSection productId={product.id} reviews={product.reviews || []} />

      {/* Related */}
      {relatedFiltered.length > 0 && (
        <section className="py-20 md:py-32 bg-secondary/30">
          <div className="container mx-auto px-4 md:px-8 lg:px-16">
            <h2 className="font-display text-4xl md:text-5xl mb-12 text-center">You May Also Like</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {relatedFiltered.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}