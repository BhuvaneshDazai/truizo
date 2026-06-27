import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Toaster } from 'react-hot-toast';
import { Providers } from '@/components/providers';
import { CustomCursor } from '@/components/cursor/custom-cursor';
import { WhatsAppButton } from '@/components/whatsapp/whatsapp-button';
import { AIAssistant } from '@/components/ai/ai-assistant';
import { CartDrawer } from '@/components/cart/cart-drawer';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { getSettings } from '@/lib/actions';
import { getBranding } from '@/lib/branding';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const b = getBranding(settings);
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
    title: {
      default: b.seoTitle || b.name,
      template: `%s | ${b.name}`,
    },
    description: b.seoDescription,
    keywords: settings?.seo_keywords || ['premium fashion', 'indian fashion', 'jackets', 'hoodies', 'luxury menswear'],
    icons: {
      icon: b.faviconUrl || '/favicon.ico',
      shortcut: b.faviconUrl || '/favicon.ico',
      apple: b.faviconUrl || '/apple-touch-icon.png',
    },
    openGraph: {
      title: b.ogTitle || b.name,
      description: b.ogDescription || b.tagline,
      type: 'website',
      siteName: b.name,
      images: b.ogImageUrl ? [{ url: b.ogImageUrl, width: 1200, height: 630, alt: b.name }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: b.ogTitle || b.name,
      description: b.ogDescription || b.tagline,
      images: b.ogImageUrl ? [b.ogImageUrl] : [],
      creator: b.twitterHandle || undefined,
    },
    alternates: {
      canonical: '/',
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const settings = await getSettings();
  const b = getBranding(settings);
  return {
    themeColor: b.themeColor,
    width: 'device-width',
    initialScale: 1,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const b = getBranding(settings);
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Providers>
          <CustomCursor />
          <Header settings={settings} branding={b} />
          <main className="min-h-screen">{children}</main>
          <Footer settings={settings} branding={b} />
          <CartDrawer />
          <WhatsAppButton settings={settings} branding={b} />
          <AIAssistant settings={settings} branding={b} />
          <Toaster
            position="top-center"
            toastOptions={{
              style: { background: '#0a0a0a', color: '#fff', fontSize: '14px', padding: '12px 20px' },
              duration: 3000,
            }}
          />
        </Providers>
      </body>
    </html>
  );
}