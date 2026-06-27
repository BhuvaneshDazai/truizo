-- =============================================================================
-- BRANDING FIELDS MIGRATION — adds new admin-configurable branding columns
-- Safe to run multiple times (uses IF NOT EXISTS where possible).
-- Apply via Supabase SQL Editor on existing deployments.
-- =============================================================================

ALTER TABLE public.website_settings
  ADD COLUMN IF NOT EXISTS brand_footer_logo TEXT,
  ADD COLUMN IF NOT EXISTS brand_copyright_text TEXT,
  ADD COLUMN IF NOT EXISTS brand_instagram_handle TEXT,
  ADD COLUMN IF NOT EXISTS seo_keywords TEXT[],
  ADD COLUMN IF NOT EXISTS og_image TEXT,
  ADD COLUMN IF NOT EXISTS og_title TEXT,
  ADD COLUMN IF NOT EXISTS og_description TEXT,
  ADD COLUMN IF NOT EXISTS twitter_handle TEXT,
  ADD COLUMN IF NOT EXISTS theme_color TEXT DEFAULT '#0a0a0a';

-- Remove the hardcoded Truizo default from brand_name and ai_name — admins now set these.
ALTER TABLE public.website_settings
  ALTER COLUMN brand_name DROP DEFAULT,
  ALTER COLUMN ai_name DROP DEFAULT;

COMMENT ON COLUMN public.website_settings.brand_name IS 'Primary brand name shown across header, footer, AI assistant, emails, Razorpay.';
COMMENT ON COLUMN public.website_settings.brand_logo IS 'Header logo image URL. Falls back to brand_name text if empty.';
COMMENT ON COLUMN public.website_settings.brand_footer_logo IS 'Footer logo image URL. Falls back to brand_logo, then brand_name.';
COMMENT ON COLUMN public.website_settings.brand_favicon IS 'Browser tab favicon URL.';
COMMENT ON COLUMN public.website_settings.brand_tagline IS 'Tagline shown on homepage, marquee, footer.';
COMMENT ON COLUMN public.website_settings.brand_copyright_text IS 'Footer copyright text. Falls back to "© YYYY Brand".';
COMMENT ON COLUMN public.website_settings.brand_instagram_handle IS 'Display handle on homepage Instagram section (e.g. @truizo).';
COMMENT ON COLUMN public.website_settings.default_seo_title IS 'Default <title> and OG title fallback.';
COMMENT ON COLUMN public.website_settings.default_seo_description IS 'Default meta description.';
COMMENT ON COLUMN public.website_settings.seo_keywords IS 'Array of SEO keywords for meta tag.';
COMMENT ON COLUMN public.website_settings.og_image IS 'Default Open Graph image (1200x630 recommended).';
COMMENT ON COLUMN public.website_settings.og_title IS 'OG title override.';
COMMENT ON COLUMN public.website_settings.og_description IS 'OG description override.';
COMMENT ON COLUMN public.website_settings.twitter_handle IS 'Twitter @handle for twitter:card meta.';
COMMENT ON COLUMN public.website_settings.theme_color IS 'Browser chrome color on mobile (e.g. #0a0a0a).';
