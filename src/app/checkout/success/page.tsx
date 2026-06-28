'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';

function SuccessContent() {
  const params = useSearchParams();
  const orderNumber = params.get('order');
  const orderId = params.get('id');
  const method = params.get('method');
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    if (orderId) createClient().from('orders').select('*').eq('id', orderId).single().then(({ data }) => setOrder(data));
  }, [orderId]);

  return (
    <div className="container mx-auto px-4 md:px-8 lg:px-16 py-20 min-h-screen flex items-center justify-center">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-w-xl w-full text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }} className="w-24 h-24 mx-auto mb-8 bg-green-500 rounded-full flex items-center justify-center">
          <CheckCircle2 className="w-12 h-12 text-white" />
        </motion.div>
        <h1 className="font-display text-5xl md:text-6xl mb-4">Thank You!</h1>
        <p className="text-lg text-muted-foreground mb-2">Your order has been {method === 'cod' ? 'placed' : 'paid'} successfully.</p>
        {orderNumber && <p className="font-display text-xl mb-8">Order #{orderNumber}</p>}

        <div className="bg-secondary p-6 mb-8 text-left space-y-3 text-sm">
          <div className="flex items-center gap-3"><Package className="w-5 h-5 text-gold-600" /><span>Order confirmation sent to your email</span></div>
          <div className="flex items-center gap-3"><Package className="w-5 h-5 text-gold-600" /><span>Tracking will be shared within 24 hours</span></div>
          <div className="flex items-center gap-3"><Package className="w-5 h-5 text-gold-600" /><span>Estimated delivery: 3-7 business days</span></div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild size="lg"><Link href={`/account/orders/${orderId}`}>View Order<ArrowRight className="w-4 h-4" /></Link></Button>
          <Button variant="outline" size="lg" asChild><Link href="/shop">Continue Shopping</Link></Button>
        </div>
      </motion.div>
    </div>
  );
}

export default function SuccessPage() {
  // useSearchParams must be wrapped in Suspense to satisfy static export.
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
