'use client';

import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

export function ContactSection({ config }: { config: any }) {
  if (!config || !config.title) return null;
  const items = [
    { icon: Mail, label: 'Email', value: config.email, href: config.email ? `mailto:${config.email}` : null },
    { icon: Phone, label: 'Phone', value: config.phone, href: config.phone ? `tel:${config.phone}` : null },
    { icon: MapPin, label: 'Address', value: config.address },
    { icon: Clock, label: 'Hours', value: config.hours },
  ].filter(i => i.value);

  return (
    <section className="py-20 md:py-32 bg-secondary/30">
      <div className="container mx-auto px-4 md:px-8 lg:px-16">
        <div className="text-center mb-12">
          {config.subtitle && <p className="text-xs uppercase tracking-[0.3em] text-gold-600 mb-4">{config.subtitle}</p>}
          <h2 className="font-display text-4xl md:text-6xl text-balance">{config.title}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-5xl mx-auto">
          {items.map((item, i) => {
            const Icon = item.icon;
            const Wrapper = item.href ? 'a' : 'div';
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.1 }} className="text-center">
                <div className="w-12 h-12 mx-auto mb-4 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{item.label}</p>
                <Wrapper {...(item.href ? { href: item.href } : {})} className="font-display text-base hover:text-gold-600 transition-colors">{item.value}</Wrapper>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}