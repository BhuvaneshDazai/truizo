import type { WebsiteSettings } from '@/lib/database.types';

/**
 * Single source of truth for branding strings. All storefront code should use
 * this so that changing Admin → Settings → Branding instantly updates everything.
 */

export const DEFAULT_BRAND_NAME = ''; // empty → components show generic placeholder
export const DEFAULT_TAGLINE = 'Crafted for the Few';

export interface BrandingValues {
  name: string;
  tagline: string;
  logoUrl: string | null;
  footerLogoUrl: string | null;
  faviconUrl: string | null;
  ogImageUrl: string | null;
  themeColor: string;
  twitterHandle: string | null;
  instagramHandle: string | null;
  seoTitle: string;
  seoDescription: string;
  ogTitle: string;
  ogDescription: string;
  copyrightText: string;
}

export function getBranding(settings: WebsiteSettings | null | undefined): BrandingValues {
  const name = settings?.brand_name || DEFAULT_BRAND_NAME;
  const tagline = settings?.brand_tagline || DEFAULT_TAGLINE;
  const seoTitle = settings?.default_seo_title || (name ? `${name} — Premium Indian Fashion` : '');
  const seoDesc = settings?.default_seo_description || (name ? `Premium Indian fashion brand by ${name} — jackets, hoodies, tees and more.` : '');
  const ogTitle = settings?.og_title || seoTitle;
  const ogDesc = settings?.og_description || seoDesc;
  const year = new Date().getFullYear();
  const copyrightText = settings?.brand_copyright_text || (name ? `© ${year} ${name}. All rights reserved.` : '');
  return {
    name,
    tagline,
    logoUrl: settings?.brand_logo || null,
    footerLogoUrl: settings?.brand_footer_logo || settings?.brand_logo || null,
    faviconUrl: settings?.brand_favicon || null,
    ogImageUrl: settings?.og_image || settings?.brand_logo || null,
    themeColor: settings?.theme_color || '#0a0a0a',
    twitterHandle: settings?.twitter_handle || null,
    instagramHandle: settings?.brand_instagram_handle || null,
    seoTitle,
    seoDescription: seoDesc,
    ogTitle,
    ogDescription: ogDesc,
    copyrightText,
  };
}