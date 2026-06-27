'use client';

import { motion } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import type { WebsiteSettings } from '@/lib/database.types';
import type { BrandingValues } from '@/lib/branding';

interface Props {
  settings: WebsiteSettings | null;
  branding: BrandingValues;
}

export function WhatsAppButton({ settings, branding }: Props) {
  const [open, setOpen] = useState(false);
  const number = settings?.whatsapp_number?.replace(/\D/g, '') || '';
  const greet = branding.name ? `Hi ${branding.name}, I'd like to know more about your products.` : `Hi! I'd like to know more about your products.`;
  const message = encodeURIComponent(greet);
  const waLink = number ? `https://wa.me/${number}?text=${message}` : '#';
  const displayNumber = settings?.whatsapp_number || 'Configure in Admin → Settings';

  return (
    <>
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.5 }} className="fixed bottom-6 right-6 z-40">
        <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0, 0.4] }} transition={{ duration: 2, repeat: Infinity }} className="absolute inset-0 bg-green-500 rounded-full" />
        <button onClick={() => setOpen(!open)} className="relative w-14 h-14 bg-green-500 hover:bg-green-600 text-white rounded-full flex items-center justify-center shadow-lg transition-colors" aria-label="WhatsApp">
          {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
        </button>
      </motion.div>

      {open && (
        <motion.div initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="fixed bottom-24 right-6 z-40 bg-background text-foreground rounded-sm shadow-2xl w-80 overflow-hidden border">
          <div className="bg-green-500 text-white p-4">
            <h3 className="font-display text-xl">Chat with us</h3>
            <p className="text-xs opacity-90">Typically replies in minutes</p>
          </div>
          <div className="p-6 space-y-4">
            <div className="bg-secondary p-4 rounded-sm">
              <p className="text-sm">👋 Hi there! Need help with sizing, an order, or just browsing? Tap below to chat on WhatsApp.</p>
            </div>
            <a href={waLink} target="_blank" rel="noopener noreferrer" className={`block w-full text-center py-3 text-sm uppercase tracking-widest transition-colors ${number ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-secondary text-muted-foreground cursor-not-allowed'}`}>
              {number ? 'Open WhatsApp' : 'Set WhatsApp number in Admin'}
            </a>
            <p className="text-xs text-muted-foreground text-center">+{displayNumber}</p>
          </div>
        </motion.div>
      )}
    </>
  );
}