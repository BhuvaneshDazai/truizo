import { getSettings } from '@/lib/actions';

export const metadata = { title: 'About Us' };

export default async function AboutPage() {
  const settings = await getSettings();
  const about = (settings as any)?.about_page || {};
  const sections = about.sections || [];

  return (
    <div className="min-h-screen">
      <section className="relative h-[60vh] min-h-[500px] overflow-hidden bg-secondary">
        {about.image && <img src={about.image} alt="" className="w-full h-full object-cover" />}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center text-center text-white px-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] mb-3 opacity-80">Our Story</p>
            <h1 className="font-display text-5xl md:text-7xl mb-4">{about.title || 'About Us'}</h1>
            {about.subtitle && <p className="text-xl opacity-90">{about.subtitle}</p>}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4 md:px-8 lg:px-16 max-w-4xl">
          {about.description && <p className="text-xl leading-relaxed mb-12 text-balance">{about.description}</p>}
          {sections.length > 0 && (
            <div className="space-y-16">
              {sections.map((s: any, i: number) => (
                <div key={i}>
                  <h2 className="font-display text-3xl md:text-4xl mb-4">{s.heading}</h2>
                  <p className="text-base text-muted-foreground leading-relaxed whitespace-pre-line">{s.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}