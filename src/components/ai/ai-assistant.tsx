'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, Loader2 } from 'lucide-react';
import type { WebsiteSettings } from '@/lib/database.types';
import type { BrandingValues } from '@/lib/branding';
import toast from 'react-hot-toast';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface Props {
  settings: WebsiteSettings | null;
  branding: BrandingValues;
}

export function AIAssistant({ settings, branding }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && messages.length === 0 && settings?.ai_welcome_message) {
      setMessages([{ role: 'assistant', content: settings.ai_welcome_message, timestamp: Date.now() }]);
    }
  }, [open, settings]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMsg, timestamp: Date.now() }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, history: messages.slice(-10) }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response || 'Sorry, I am having trouble right now. Please contact support.', timestamp: Date.now() }]);
    } catch {
      toast.error('Unable to reach assistant');
    } finally {
      setLoading(false);
    }
  };

  if (settings && settings.ai_enabled === false) return null;

  const assistantName = settings?.ai_name || `${branding.name || 'Store'} Assistant`;

  return (
    <>
      <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 2 }} onClick={() => setOpen(!open)} className="fixed bottom-6 left-6 z-40 w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors" aria-label={`${assistantName} — Open chat`}>
        {open ? <X className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.95 }} className="fixed bottom-24 left-6 z-40 bg-background border shadow-2xl rounded-sm w-[380px] max-w-[calc(100vw-3rem)] h-[560px] flex flex-col overflow-hidden">
            <div className="bg-primary text-primary-foreground p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gold-500 rounded-full flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg">{assistantName}</h3>
                  <p className="text-xs opacity-80">Online · typically replies instantly</p>
                </div>
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-4 py-2.5 rounded-sm text-sm ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                    {m.content}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-secondary px-4 py-2.5 rounded-sm text-sm flex items-center gap-2">
                    <Loader2 className="w-3 h-3 animate-spin" /> Thinking...
                  </div>
                </div>
              )}
            </div>

            <div className="border-t p-3 flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Ask me anything..." className="flex-1 px-3 py-2 text-sm bg-secondary rounded-sm focus:outline-none focus:ring-1 focus:ring-primary" />
              <button onClick={send} disabled={loading || !input.trim()} className="w-10 h-10 bg-primary text-primary-foreground rounded-sm flex items-center justify-center hover:bg-primary/90 disabled:opacity-50 transition-colors">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}