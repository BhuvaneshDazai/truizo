import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getCollections } from '@/lib/actions';

export const metadata = { title: 'Collections' };

export default async function CollectionsIndex() {
  const collections = await getCollections();

  return (
    <div className="min-h-screen">
      <section className="py-20 md:py-28 text-center container-padding">
        <p className="text-xs uppercase tracking-[0.3em] text-gold-600 mb-4">Curated</p>
        <h1 className="font-display text-5xl md:text-7xl">Collections</h1>
        <p className="mt-4 text-muted-foreground max-w-xl mx-auto">Handpicked edits from the atelier.</p>
      </section>
      <section className="container mx-auto px-4 md:px-8 lg:px-16 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((c) => (
            <Link key={c.id} href={`/collections/${c.slug}`} className="group block relative aspect-[4/5] overflow-hidden bg-secondary">
              {(c.image_url || c.banner_url) && <img src={c.banner_url || c.image_url} alt={c.name} className="w-full h-full object-cover img-hover-zoom" loading="lazy" />}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-8 left-8 right-8 text-white">
                <p className="text-xs uppercase tracking-widest opacity-80 mb-2">{c.collection_type}</p>
                <h2 className="font-display text-3xl mb-3">{c.name}</h2>
                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-widest group-hover:gap-3 transition-all">Explore <ArrowRight className="w-3 h-3" /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}