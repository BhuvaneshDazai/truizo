import { getSettings } from '@/lib/actions';
import { ContactForm } from '@/components/contact/contact-form';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

export const metadata = { title: 'Contact' };

export default async function ContactPage() {
  const settings = await getSettings();
  const c = (settings as any)?.contact_page || {};
  const items = [
    { icon: Mail, label: 'Email', value: c.email, href: c.email ? `mailto:${c.email}` : null },
    { icon: Phone, label: 'Phone', value: c.phone, href: c.phone ? `tel:${c.phone}` : null },
    { icon: MapPin, label: 'Address', value: c.address },
    { icon: Clock, label: 'Hours', value: c.working_hours },
  ].filter(i => i.value);

  return (
    <div className="min-h-screen">
      <section className="py-20 md:py-28 text-center container-padding">
        <p className="text-xs uppercase tracking-[0.3em] text-gold-600 mb-4">{c.subtitle || 'Get in Touch'}</p>
        <h1 className="font-display text-5xl md:text-7xl">{c.title || 'Contact Us'}</h1>
        {c.description && <p className="mt-4 text-muted-foreground max-w-xl mx-auto">{c.description}</p>}
      </section>

      <section className="container mx-auto px-4 md:px-8 lg:px-16 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16 max-w-5xl mx-auto">
          {items.map((item, i) => {
            const Icon = item.icon;
            const Wrapper: any = item.href ? 'a' : 'div';
            return (
              <div key={i} className="text-center">
                <div className="w-14 h-14 mx-auto mb-4 bg-primary text-primary-foreground rounded-full flex items-center justify-center"><Icon className="w-5 h-5" /></div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{item.label}</p>
                <Wrapper {...(item.href ? { href: item.href } : {})} className="font-display text-base hover:text-gold-600">{item.value}</Wrapper>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          <ContactForm />
          {c.map_embed && (
            <div className="aspect-square lg:aspect-auto">
              <iframe src={c.map_embed} className="w-full h-full border-0" loading="lazy" />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}