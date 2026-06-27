'use client';

import Link from 'next/link';
import { XCircle, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function FailedPage() {
  return (
    <div className="container mx-auto px-4 md:px-8 lg:px-16 py-20 min-h-screen flex items-center justify-center">
      <div className="max-w-xl w-full text-center">
        <div className="w-24 h-24 mx-auto mb-8 bg-destructive rounded-full flex items-center justify-center">
          <XCircle className="w-12 h-12 text-white" />
        </div>
        <h1 className="font-display text-5xl mb-4">Payment Failed</h1>
        <p className="text-lg text-muted-foreground mb-8">We were unable to process your payment. Please try again.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild size="lg"><Link href="/checkout"><RefreshCcw className="w-4 h-4" /> Try Again</Link></Button>
          <Button variant="outline" size="lg" asChild><Link href="/contact">Contact Support</Link></Button>
        </div>
      </div>
    </div>
  );
}