-- =============================================================================
-- TRUIZO — Complete Production Database Schema
-- Run in Supabase SQL Editor: Project → SQL Editor → New Query → Paste → Run
-- =============================================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. USERS (extends auth.users)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  date_of_birth DATE,
  gender TEXT CHECK (gender IN ('male','female','other','prefer_not_to_say')),
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_phone ON public.users(phone);

-- =============================================================================
-- 2. ADMINS
-- =============================================================================
CREATE TYPE admin_role AS ENUM ('super_admin', 'admin', 'manager', 'staff', 'support');

CREATE TABLE IF NOT EXISTS public.admins (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role admin_role DEFAULT 'staff' NOT NULL,
  is_active BOOLEAN DEFAULT true,
  avatar_url TEXT,
  permissions JSONB DEFAULT '{}'::jsonb,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_admins_role ON public.admins(role);

-- =============================================================================
-- 3. CATEGORIES (dynamic — admin creates)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  image_url TEXT,
  banner_url TEXT,
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_categories_slug ON public.categories(slug);
CREATE INDEX idx_categories_parent ON public.categories(parent_id);
CREATE INDEX idx_categories_active ON public.categories(is_active);

-- =============================================================================
-- 4. COLLECTIONS (dynamic — admin creates)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  image_url TEXT,
  banner_url TEXT,
  collection_type TEXT CHECK (collection_type IN ('featured','new_arrival','best_seller','trending','seasonal','regular')) DEFAULT 'regular',
  season TEXT,
  year INT,
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  display_order INT DEFAULT 0,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  seo_title TEXT,
  seo_description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_collections_slug ON public.collections(slug);
CREATE INDEX idx_collections_type ON public.collections(collection_type);
CREATE INDEX idx_collections_active ON public.collections(is_active);

-- =============================================================================
-- 5. PRODUCTS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  sku TEXT UNIQUE,
  short_description TEXT,
  description TEXT,
  price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  compare_at_price NUMERIC(12, 2) CHECK (compare_at_price >= 0),
  cost_price NUMERIC(12, 2),
  currency TEXT DEFAULT 'INR' NOT NULL,
  tax_rate NUMERIC(5, 2) DEFAULT 0,
  images TEXT[] DEFAULT ARRAY[]::TEXT[],
  videos TEXT[] DEFAULT ARRAY[]::TEXT[],
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  brand TEXT,
  tags TEXT[],
  material TEXT,
  care_instructions TEXT,
  sizes TEXT[] DEFAULT ARRAY[]::TEXT[],
  colors JSONB DEFAULT '[]'::jsonb,
  size_chart JSONB,
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  is_new_arrival BOOLEAN DEFAULT false,
  is_best_seller BOOLEAN DEFAULT false,
  is_trending BOOLEAN DEFAULT false,
  track_inventory BOOLEAN DEFAULT true,
  total_stock INT DEFAULT 0,
  low_stock_threshold INT DEFAULT 5,
  weight_grams INT,
  requires_shipping BOOLEAN DEFAULT true,
  free_shipping BOOLEAN DEFAULT false,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT[],
  avg_rating NUMERIC(3, 2) DEFAULT 0,
  review_count INT DEFAULT 0,
  total_sold INT DEFAULT 0,
  view_count INT DEFAULT 0,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_products_slug ON public.products(slug);
CREATE INDEX idx_products_sku ON public.products(sku);
CREATE INDEX idx_products_category ON public.products(category_id);
CREATE INDEX idx_products_active ON public.products(is_active);
CREATE INDEX idx_products_featured ON public.products(is_featured);
CREATE INDEX idx_products_new_arrival ON public.products(is_new_arrival);
CREATE INDEX idx_products_best_seller ON public.products(is_best_seller);
CREATE INDEX idx_products_trending ON public.products(is_trending);
CREATE INDEX idx_products_price ON public.products(price);
CREATE INDEX idx_products_search ON public.products USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '') || ' ' || COALESCE(brand, '')));

-- =============================================================================
-- 6. PRODUCT_COLLECTIONS (many-to-many)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.product_collections (
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  collection_id UUID REFERENCES public.collections(id) ON DELETE CASCADE,
  display_order INT DEFAULT 0,
  PRIMARY KEY (product_id, collection_id)
);

-- =============================================================================
-- 7. PRODUCT_VARIANTS (size × color combinations with stock)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  sku TEXT UNIQUE,
  size TEXT NOT NULL,
  color_name TEXT,
  color_hex TEXT,
  stock_quantity INT DEFAULT 0 CHECK (stock_quantity >= 0),
  reserved_quantity INT DEFAULT 0,
  price_adjustment NUMERIC(12, 2) DEFAULT 0,
  images TEXT[] DEFAULT ARRAY[]::TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(product_id, size, color_name)
);

CREATE INDEX idx_variants_product ON public.product_variants(product_id);
CREATE INDEX idx_variants_sku ON public.product_variants(sku);

-- =============================================================================
-- 8. ADDRESSES
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  label TEXT DEFAULT 'Home',
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  alternate_phone TEXT,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  landmark TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  country TEXT DEFAULT 'India' NOT NULL,
  address_type TEXT CHECK (address_type IN ('home','work','other')) DEFAULT 'home',
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_addresses_user ON public.addresses(user_id);

-- =============================================================================
-- 9. ORDERS
-- =============================================================================
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned', 'refunded');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded', 'partially_refunded');
CREATE TYPE payment_method AS ENUM ('upi', 'gpay', 'phonepe', 'paytm', 'credit_card', 'debit_card', 'net_banking', 'cod');

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  status order_status DEFAULT 'pending' NOT NULL,
  payment_status payment_status DEFAULT 'pending' NOT NULL,
  payment_method payment_method,
  subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0,
  discount NUMERIC(12, 2) DEFAULT 0,
  coupon_discount NUMERIC(12, 2) DEFAULT 0,
  tax_amount NUMERIC(12, 2) DEFAULT 0,
  shipping_amount NUMERIC(12, 2) DEFAULT 0,
  total NUMERIC(12, 2) NOT NULL DEFAULT 0,
  currency TEXT DEFAULT 'INR' NOT NULL,
  shipping_address_id UUID REFERENCES public.addresses(id),
  shipping_address JSONB,
  billing_address JSONB,
  coupon_id UUID,
  coupon_code TEXT,
  notes TEXT,
  internal_notes TEXT,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  razorpay_signature TEXT,
  tracking_number TEXT,
  tracking_url TEXT,
  shipped_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_orders_user ON public.orders(user_id);
CREATE INDEX idx_orders_number ON public.orders(order_number);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX idx_orders_created ON public.orders(created_at DESC);
CREATE INDEX idx_orders_razorpay ON public.orders(razorpay_order_id);

-- =============================================================================
-- 10. ORDER_ITEMS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT,
  sku TEXT,
  size TEXT,
  color_name TEXT,
  color_hex TEXT,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12, 2) NOT NULL,
  total_price NUMERIC(12, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_order_items_order ON public.order_items(order_id);
CREATE INDEX idx_order_items_product ON public.order_items(product_id);

-- =============================================================================
-- 11. PAYMENTS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  razorpay_signature TEXT,
  amount NUMERIC(12, 2) NOT NULL,
  currency TEXT DEFAULT 'INR' NOT NULL,
  method TEXT,
  status TEXT,
  error_code TEXT,
  error_description TEXT,
  raw_response JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payments_order ON public.payments(order_id);

-- =============================================================================
-- 12. COUPONS
-- =============================================================================
CREATE TYPE discount_type AS ENUM ('percentage', 'fixed_amount');

CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  discount_type discount_type NOT NULL,
  discount_value NUMERIC(12, 2) NOT NULL CHECK (discount_value > 0),
  min_order_amount NUMERIC(12, 2) DEFAULT 0,
  max_discount_amount NUMERIC(12, 2),
  usage_limit INT,
  usage_count INT DEFAULT 0,
  usage_per_user INT DEFAULT 1,
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  applicable_categories UUID[],
  applicable_products UUID[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_coupons_code ON public.coupons(code);
CREATE INDEX idx_coupons_active ON public.coupons(is_active);

-- =============================================================================
-- 13. WISHLISTS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.wishlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

CREATE INDEX idx_wishlists_user ON public.wishlists(user_id);

-- =============================================================================
-- 14. REVIEWS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT,
  images TEXT[] DEFAULT ARRAY[]::TEXT[],
  is_verified_purchase BOOLEAN DEFAULT false,
  is_approved BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  helpful_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reviews_product ON public.reviews(product_id);
CREATE INDEX idx_reviews_user ON public.reviews(user_id);

-- =============================================================================
-- 15. INVENTORY_LOG
-- =============================================================================
CREATE TYPE inventory_movement_type AS ENUM ('purchase', 'sale', 'return', 'adjustment', 'damaged', 'reserved', 'released');

CREATE TABLE IF NOT EXISTS public.inventory_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  movement_type inventory_movement_type NOT NULL,
  quantity_change INT NOT NULL,
  previous_stock INT NOT NULL,
  new_stock INT NOT NULL,
  reference_id UUID,
  reference_type TEXT,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_inventory_product ON public.inventory_logs(product_id);
CREATE INDEX idx_inventory_variant ON public.inventory_logs(variant_id);
CREATE INDEX idx_inventory_created ON public.inventory_logs(created_at DESC);

-- =============================================================================
-- 16. SUPPORT_TICKETS
-- =============================================================================
CREATE TYPE ticket_status AS ENUM ('open', 'in_progress', 'waiting_customer', 'resolved', 'closed');
CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high', 'urgent');

CREATE TABLE IF NOT EXISTS public.support_tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_number TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT,
  status ticket_status DEFAULT 'open' NOT NULL,
  priority ticket_priority DEFAULT 'medium' NOT NULL,
  assigned_to UUID REFERENCES public.admins(id),
  order_id UUID REFERENCES public.orders(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.support_ticket_replies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id UUID REFERENCES public.support_tickets(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id),
  admin_id UUID REFERENCES public.admins(id),
  message TEXT NOT NULL,
  is_internal_note BOOLEAN DEFAULT false,
  attachments TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 17. FAQ
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.faq_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.faq (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES public.faq_categories(id) ON DELETE SET NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 18. WEBSITE_SETTINGS (single-row config)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.website_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  -- Core branding (configurable from Admin → Settings → Branding)
  brand_name TEXT,
  brand_logo TEXT,
  brand_favicon TEXT,
  brand_footer_logo TEXT,
  brand_tagline TEXT,
  brand_copyright_text TEXT,
  brand_instagram_handle TEXT,
  -- SEO metadata
  default_seo_title TEXT,
  default_seo_description TEXT,
  seo_keywords TEXT[],
  -- Open Graph / social sharing
  og_image TEXT,
  og_title TEXT,
  og_description TEXT,
  twitter_handle TEXT,
  -- Theme
  theme_color TEXT DEFAULT '#0a0a0a',
  theme_colors JSONB DEFAULT '{}'::jsonb,
  custom_css TEXT,
  -- Contact
  business_name TEXT,
  email_primary TEXT,
  email_support TEXT,
  phone_primary TEXT,
  whatsapp_number TEXT,
  business_address TEXT,
  working_hours TEXT,
  -- Social
  social_instagram TEXT,
  social_facebook TEXT,
  social_twitter TEXT,
  social_youtube TEXT,
  social_pinterest TEXT,
  social_linkedin TEXT,
  -- Home Page (JSON for full editor flexibility)
  home_hero JSONB DEFAULT '[]'::jsonb,
  home_promo_banners JSONB DEFAULT '[]'::jsonb,
  home_featured JSONB DEFAULT '{}'::jsonb,
  home_sections JSONB DEFAULT '[]'::jsonb,
  home_brand_story JSONB DEFAULT '{}'::jsonb,
  home_reviews JSONB DEFAULT '[]'::jsonb,
  home_newsletter JSONB DEFAULT '{}'::jsonb,
  home_instagram JSONB DEFAULT '[]'::jsonb,
  home_contact JSONB DEFAULT '{}'::jsonb,
  -- Policies & Pages
  about_page JSONB DEFAULT '{}'::jsonb,
  contact_page JSONB DEFAULT '{}'::jsonb,
  shipping_policy TEXT,
  return_policy TEXT,
  refund_policy TEXT,
  terms_conditions TEXT,
  privacy_policy TEXT,
  -- AI
  ai_enabled BOOLEAN DEFAULT true,
  ai_welcome_message TEXT,
  ai_name TEXT,
  -- Feature toggles
  cod_enabled BOOLEAN DEFAULT true,
  free_shipping_threshold NUMERIC(12, 2) DEFAULT 999,
  default_shipping_amount NUMERIC(12, 2) DEFAULT 99,
  -- Analytics
  ga_id TEXT,
  facebook_pixel TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Insert default settings row
INSERT INTO public.website_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- 19. AI_KNOWLEDGE_BASE
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.ai_knowledge_base (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT,
  keywords TEXT[],
  intent TEXT,
  priority INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ai_kb_intent ON public.ai_knowledge_base(intent);
CREATE INDEX idx_ai_kb_active ON public.ai_knowledge_base(is_active);

-- =============================================================================
-- 20. AI_CHAT_LOGS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.ai_chat_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  session_id TEXT,
  user_message TEXT NOT NULL,
  ai_response TEXT NOT NULL,
  matched_kb_id UUID REFERENCES public.ai_knowledge_base(id),
  was_helpful BOOLEAN,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 21. NEWSLETTER_SUBSCRIPTIONS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.newsletter_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  is_subscribed BOOLEAN DEFAULT true,
  source TEXT,
  subscribed_at TIMESTAMPTZ DEFAULT NOW(),
  unsubscribed_at TIMESTAMPTZ
);

-- =============================================================================
-- 22. MEDIA_LIBRARY
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.media_library (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  filename TEXT NOT NULL,
  url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size BIGINT,
  width INT,
  height INT,
  alt_text TEXT,
  folder TEXT DEFAULT 'general',
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_media_folder ON public.media_library(folder);
CREATE INDEX idx_media_type ON public.media_library(file_type);

-- =============================================================================
-- 23. TRIGGERS
-- =============================================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOR t IN SELECT unnest(ARRAY['users','admins','categories','collections','products','product_variants','orders','coupons','addresses','reviews','support_tickets','website_settings','ai_knowledge_base','faq'])
  LOOP
    EXECUTE format('CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()', t);
  END LOOP;
END $$;

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update product total_stock from variants
CREATE OR REPLACE FUNCTION update_product_total_stock()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.products
  SET total_stock = COALESCE((
    SELECT SUM(stock_quantity) FROM public.product_variants WHERE product_id = COALESCE(NEW.product_id, OLD.product_id) AND is_active = true
  ), 0)
  WHERE id = COALESCE(NEW.product_id, OLD.product_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS variant_stock_change ON public.product_variants;
CREATE TRIGGER variant_stock_change
  AFTER INSERT OR UPDATE OR DELETE ON public.product_variants
  FOR EACH ROW EXECUTE FUNCTION update_product_total_stock();

-- Update product avg_rating
CREATE OR REPLACE FUNCTION update_product_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.products
  SET avg_rating = COALESCE((
    SELECT AVG(rating)::NUMERIC(3,2) FROM public.reviews WHERE product_id = COALESCE(NEW.product_id, OLD.product_id) AND is_approved = true
  ), 0),
  review_count = (
    SELECT COUNT(*) FROM public.reviews WHERE product_id = COALESCE(NEW.product_id, OLD.product_id) AND is_approved = true
  )
  WHERE id = COALESCE(NEW.product_id, OLD.product_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS review_change ON public.reviews;
CREATE TRIGGER review_change
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION update_product_rating();

-- Generate order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number = 'TRZ' || TO_CHAR(NOW(), 'YYYYMMDD') || LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS order_number_trigger ON public.orders;
CREATE TRIGGER order_number_trigger
  BEFORE INSERT ON public.orders
  FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- Generate ticket number
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.ticket_number IS NULL OR NEW.ticket_number = '' THEN
    NEW.ticket_number = 'TKT' || TO_CHAR(NOW(), 'YYYYMMDD') || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS ticket_number_trigger ON public.support_tickets;
CREATE TRIGGER ticket_number_trigger
  BEFORE INSERT ON public.support_tickets
  FOR EACH ROW EXECUTE FUNCTION generate_ticket_number();

-- =============================================================================
-- 24. ROW-LEVEL SECURITY
-- =============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faq ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faq_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_chat_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_library ENABLE ROW LEVEL SECURITY;

-- Helper function: is_admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid() AND is_active = true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Public read policies
CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (is_active = true);
CREATE POLICY "Public read collections" ON public.collections FOR SELECT USING (is_active = true);
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (is_active = true);
CREATE POLICY "Public read variants" ON public.product_variants FOR SELECT USING (true);
CREATE POLICY "Public read product_collections" ON public.product_collections FOR SELECT USING (true);
CREATE POLICY "Public read approved reviews" ON public.reviews FOR SELECT USING (is_approved = true);
CREATE POLICY "Public read faq" ON public.faq FOR SELECT USING (is_active = true);
CREATE POLICY "Public read faq categories" ON public.faq_categories FOR SELECT USING (is_active = true);
CREATE POLICY "Public read website_settings" ON public.website_settings FOR SELECT USING (true);
CREATE POLICY "Public read coupons" ON public.coupons FOR SELECT USING (is_active = true AND (expires_at IS NULL OR expires_at > NOW()));

-- User policies
CREATE POLICY "Users view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users manage own addresses" ON public.addresses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users view own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create own orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users view own order items" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
);

CREATE POLICY "Users manage own wishlist" ON public.wishlists FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users create reviews" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own reviews" ON public.reviews FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Anyone create support ticket" ON public.support_tickets FOR INSERT WITH CHECK (true);
CREATE POLICY "Users view own tickets" ON public.support_tickets FOR SELECT USING (auth.uid() = user_id OR email = (SELECT email FROM auth.users WHERE id = auth.uid()));
CREATE POLICY "Anyone subscribe newsletter" ON public.newsletter_subscriptions FOR INSERT WITH CHECK (true);

-- Admin policies (full access)
CREATE POLICY "Admins manage categories" ON public.categories FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage collections" ON public.collections FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage products" ON public.products FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage variants" ON public.product_variants FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage product_collections" ON public.product_collections FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage orders" ON public.orders FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage order_items" ON public.order_items FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage payments" ON public.payments FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage coupons" ON public.coupons FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage inventory" ON public.inventory_logs FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage tickets" ON public.support_tickets FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage ticket replies" ON public.support_ticket_replies FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage faq" ON public.faq FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage faq categories" ON public.faq_categories FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage website settings" ON public.website_settings FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage AI KB" ON public.ai_knowledge_base FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins view chat logs" ON public.ai_chat_logs FOR SELECT USING (is_admin());
CREATE POLICY "Anyone insert chat logs" ON public.ai_chat_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins manage media" ON public.media_library FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage users" ON public.users FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage admins" ON public.admins FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins manage reviews" ON public.reviews FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins view addresses" ON public.addresses FOR SELECT USING (is_admin());
CREATE POLICY "Admins view wishlists" ON public.wishlists FOR SELECT USING (is_admin());

-- =============================================================================
-- 25. STORAGE BUCKETS (run via Supabase Dashboard Storage → Create bucket)
-- =============================================================================
-- Run these manually in Supabase Dashboard → Storage → New Bucket:
--   - products (Public)
--   - categories (Public)
--   - collections (Public)
--   - banners (Public)
--   - media (Public)
--   - reviews (Public)
--   - avatars (Public)
-- =============================================================================

-- =============================================================================
-- DONE. Schema is complete and ready for production.
-- =============================================================================
