'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';
import { subscribeNewsletter } from '@/lib/actions';
import toast from 'react-hot-toast';

export function NewsletterSection({ config }: { config: any }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  if (!config || !config.title) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    const result = await subscribeNewsletter(email, 'home');
    setLoading(false);
    if (result.success) {
      setDone(true);
      setEmail('');
      toast.success(config.success_message || 'Subscribed!');
      setTimeout(() => setDone(false), 5000);
    } else {
      toast.error('Something went wrong');
    }
  };

  return (
    <section className="py-20 md:py-32" style={{ background: config.background_color || '#0a0a0a', color: '#fff' }}>
      <div className="container mx-auto px-4 md:px-8 lg:px-16 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          {config.subtitle && <p className="text-xs uppercase tracking-[0.3em] text-gold-300 mb-4">{config.subtitle}</p>}
          <h2 className="font-display text-4xl md:text-6xl mb-6 text-balance">{config.title}</h2>
          {config.description && <p className="text-base md:text-lg opacity-80 max-w-2xl mx-auto mb-10">{config.description}</p>}
          {config.discount_offer && <p className="text-sm text-gold-300 mb-6">{config.discount_offer}</p>}

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={config.placeholder_email || 'your@email.com'} className="flex-1 bg-white/10 border border-white/20 px-5 py-4 text-white placeholder:text-white/50 focus:outline-none focus:border-gold-300" />
            <button type="submit" disabled={loading || done} className="bg-white text-black px-8 py-4 text-sm uppercase tracking-widest hover:bg-gold-300 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? 'Subscribing...' : done ? <><CheckCircle className="w-4 h-4" /> Done</> : config.button_text || 'Subscribe'}
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}