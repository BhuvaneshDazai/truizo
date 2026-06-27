import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight, Star } from 'lucide-react';
import { getSettings, getCollections, getProducts, getFeaturedReviews } from '@/lib/actions';
import { getBranding } from '@/lib/branding';
import { HeroBanner } from '@/components/home/hero';
import { ProductCard } from '@/components/product/product-card';
import { ReviewCard } from '@/components/home/review-card';
import { NewsletterSection } from '@/components/home/newsletter';
import { BrandStorySection } from '@/components/home/brand-story';
import { InstagramGallery } from '@/components/home/instagram-gallery';
import { ContactSection } from '@/components/home/contact-section';
import { PromotionalBanners } from '@/components/home/promo-banners';
import { SectionHeader } from '@/components/home/section-header';
import { MarqueeText } from '@/components/home/marquee';
import { Skeleton } from '@/components/ui/skeleton';

export const revalidate = 60;

export default async function HomePage() {
  const settings = await getSettings();
  const branding = getBranding(settings);
  const collections = await getCollections();
  const newArrivals = await getProducts({ isNewArrival: true, limit: 8 });
  const bestSellers = await getProducts({ isBestSeller: true, limit: 4 });
  const trending = await getProducts({ isTrending: true, limit: 4 });
  const seasonal = collections.filter(c => c.collection_type === 'seasonal');
  const reviews = await getFeaturedReviews(6);
  const featuredCollections = collections.filter(c => c.is_featured).slice(0, 3);

  return (
    <>
      <HeroBanner slides={settings?.home_hero || []} />

      <PromotionalBanners />

      <MarqueeText text={`${branding.name} — ${branding.tagline} — Free Shipping Above ₹999 — Premium Indian Fashion`} />

      {/* Featured Collections */}
      {featuredCollections.length > 0 && (
        <section className="py-20 md:py-32">
          <div className="container mx-auto px-4 md:px-8 lg:px-16">
            <SectionHeader eyebrow="Curated" title="Featured Collections" subtitle="Our most loved edits, handpicked." />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
              {featuredCollections.map((c, i) => (
                <Link key={c.id} href={`/collections/${c.slug}`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
                    <img src={c.banner_url || c.image_url || ''} alt={c.name} className="w-full h-full object-cover img-hover-zoom" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <p className="text-xs uppercase tracking-widest opacity-80 mb-2">{c.collection_type}</p>
                      <h3 className="font-display text-2xl md:text-3xl mb-3">{c.name}</h3>
                      <span className="inline-flex items-center gap-2 text-xs uppercase tracking-widest group-hover:gap-3 transition-all">
                        Explore <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="py-20 md:py-32 bg-secondary/30">
          <div className="container mx-auto px-4 md:px-8 lg:px-16">
            <SectionHeader eyebrow="Just Dropped" title="New Arrivals" subtitle="The latest additions to the atelier." link={{ href: '/collections/new-arrivals', label: 'View All' }} />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 mt-12">
              {newArrivals.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="py-20 md:py-32">
          <div className="container mx-auto px-4 md:px-8 lg:px-16">
            <SectionHeader eyebrow="Most Loved" title="Best Sellers" subtitle="The pieces our community loves." link={{ href: '/collections/best-sellers', label: 'View All' }} />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mt-12">
              {bestSellers.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* Seasonal Collections */}
      {seasonal.length > 0 && (
        <section className="py-20 md:py-32 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 md:px-8 lg:px-16">
            <SectionHeader eyebrow="Seasonal" title="Winter Edit" subtitle="Premium pieces for the season." dark />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
              {seasonal.slice(0, 2).map((c) => (
                <Link key={c.id} href={`/collections/${c.slug}`} className="group block relative aspect-[4/3] overflow-hidden">
                  <img src={c.banner_url || c.image_url || ''} alt={c.name} className="w-full h-full object-cover img-hover-zoom opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <div className="absolute bottom-8 left-8 right-8">
                    <h3 className="font-display text-3xl md:text-5xl mb-3">{c.name}</h3>
                    <span className="inline-flex items-center gap-2 text-xs uppercase tracking-widest">
                      Shop Now <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending */}
      {trending.length > 0 && (
        <section className="py-20 md:py-32">
          <div className="container mx-auto px-4 md:px-8 lg:px-16">
            <SectionHeader eyebrow="Trending" title="What's Hot Now" link={{ href: '/collections/trending-now', label: 'View All' }} />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mt-12">
              {trending.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* Brand Story */}
      <BrandStorySection story={settings?.home_brand_story} />

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="py-20 md:py-32 bg-secondary/30">
          <div className="container mx-auto px-4 md:px-8 lg:px-16">
            <SectionHeader eyebrow="Reviews" title="What Our Customers Say" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
              {reviews.map((r, i) => <ReviewCard key={r.id} review={r} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* Instagram */}
      <InstagramGallery images={(settings as any)?.home_instagram || []} settings={settings} branding={branding} />

      {/* Newsletter */}
      <NewsletterSection config={(settings as any)?.home_newsletter} />

      {/* Contact */}
      <ContactSection config={(settings as any)?.home_contact} />
    </>
  );
}