'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { WebsiteSettings } from '@/lib/database.types';

// Fallback brand — only used if Supabase is unreachable or settings row is missing.
// In production, Admin → Settings → Branding should always be configured.
export const BRAND_FALLBACK = {
  brand_name: '',
  brand_logo: null,
  brand_favicon: null,
  brand_footer_logo: null,
  brand_tagline: 'Crafted for the Few',
  brand_copyright_text: null,
  brand_instagram_handle: null,
  default_seo_title: null,
  default_seo_description: null,
  seo_keywords: [],
  og_image: null,
  og_title: null,
  og_description: null,
  twitter_handle: null,
  theme_color: '#0a0a0a',
} as const;

export function useSettings() {
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const supabase = createClient();
    const run = async () => {
      try {
        const { data } = await supabase
          .from('website_settings')
          .select('*')
          .eq('id', 1)
          .single();
        if (mounted) {
          setSettings((data as WebsiteSettings | null) ?? null);
        }
      } catch {
        // Ignore — settings remain null and we fall back to BRAND_FALLBACK.
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => {
      mounted = false;
    };
  }, []);

  return { settings, loading };
}

/** Resolve a brand value, falling back to BRAND_FALLBACK only if not configured. */
export function brand(settings: WebsiteSettings | null | undefined, key: keyof typeof BRAND_FALLBACK) {
  return (settings?.[key] as any) ?? BRAND_FALLBACK[key];
}