export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AdminRole = 'super_admin' | 'admin' | 'manager' | 'staff' | 'support';
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned' | 'refunded';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';
export type PaymentMethod = 'upi' | 'gpay' | 'phonepe' | 'paytm' | 'credit_card' | 'debit_card' | 'net_banking' | 'cod';
export type CollectionType = 'featured' | 'new_arrival' | 'best_seller' | 'trending' | 'seasonal' | 'regular';
export type DiscountType = 'percentage' | 'fixed_amount';
export type TicketStatus = 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';
export type InventoryMovementType = 'purchase' | 'sale' | 'return' | 'adjustment' | 'damaged' | 'reserved' | 'released';

// Use a fully permissive row type across all tables. Supabase's generated
// types are too strict for the dynamic-schema approach used here (we let the
// DB define its own columns and select arbitrary ones). Forcing the row shape
// to `never` breaks every `.select('*')` / `.insert({...})` call. Use the
// top-level interfaces (Product, Category, ...) at call sites when you need
// real types.
type AnyRow = any;

export interface Database {
  public: {
    Tables: {
      users: { Row: AnyRow };
      admins: { Row: AnyRow };
      categories: { Row: AnyRow };
      collections: { Row: AnyRow };
      products: { Row: AnyRow };
      product_collections: { Row: AnyRow };
      product_variants: { Row: AnyRow };
      addresses: { Row: AnyRow };
      orders: { Row: AnyRow };
      order_items: { Row: AnyRow };
      payments: { Row: AnyRow };
      coupons: { Row: AnyRow };
      wishlists: { Row: AnyRow };
      reviews: { Row: AnyRow };
      inventory_logs: { Row: AnyRow };
      support_tickets: { Row: AnyRow };
      support_ticket_replies: { Row: AnyRow };
      faq_categories: { Row: AnyRow };
      faq: { Row: AnyRow };
      website_settings: { Row: AnyRow };
      ai_knowledge_base: { Row: AnyRow };
      ai_chat_logs: { Row: AnyRow };
      newsletter_subscriptions: { Row: AnyRow };
      media_library: { Row: AnyRow };
    };
    Views: { [_ in never]: never };
    Functions: { is_admin: { Args: Record<string, never>; Returns: boolean } };
    Enums: { [_ in never]: never };
  };
}

// Convenience types
export type User = Database['public']['Tables']['users']['Row'];
export type Admin = Database['public']['Tables']['admins']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export type Collection = Database['public']['Tables']['collections']['Row'];
export type Product = Database['public']['Tables']['products']['Row'];
export type ProductVariant = Database['public']['Tables']['product_variants']['Row'];
export type Address = Database['public']['Tables']['addresses']['Row'];
export type Order = Database['public']['Tables']['orders']['Row'];
export type OrderItem = Database['public']['Tables']['order_items']['Row'];
export type Payment = Database['public']['Tables']['payments']['Row'];
export type Coupon = Database['public']['Tables']['coupons']['Row'];
export type Wishlist = Database['public']['Tables']['wishlists']['Row'];
export type Review = Database['public']['Tables']['reviews']['Row'];
export type FAQItem = Database['public']['Tables']['faq']['Row'];
export type FAQCategory = Database['public']['Tables']['faq_categories']['Row'];
export type AIKnowledgeBase = Database['public']['Tables']['ai_knowledge_base']['Row'];
export type SupportTicket = Database['public']['Tables']['support_tickets']['Row'];

export interface ProductColor {
  name: string;
  hex: string;
  image?: string;
}

export interface ProductWithRelations extends Product {
  category?: Category | null;
  collections?: Collection[];
  variants?: ProductVariant[];
  reviews?: Review[];
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  size?: string;
  colorName?: string;
  colorHex?: string;
  quantity: number;
  maxStock?: number;
  sku?: string;
}

export interface HeroSlide {
  id: number;
  title: string;
  subtitle: string;
  description?: string;
  image: string;
  cta_text: string;
  cta_link: string;
  alignment?: 'left' | 'center' | 'right';
  is_active: boolean;
}

export interface WebsiteSettings {
  // Core branding
  brand_name: string | null;
  brand_logo: string | null;
  brand_favicon: string | null;
  brand_footer_logo: string | null;
  brand_tagline: string | null;
  brand_copyright_text: string | null;
  brand_instagram_handle: string | null;

  // SEO metadata
  default_seo_title: string | null;
  default_seo_description: string | null;
  seo_keywords: string[] | null;

  // Open Graph / social sharing
  og_image: string | null;
  og_title: string | null;
  og_description: string | null;
  twitter_handle: string | null;

  // Favicon / theme
  theme_color: string | null;

  // Business info
  business_name: string | null;
  email_primary: string | null;
  email_support: string | null;
  phone_primary: string | null;
  whatsapp_number: string | null;
  business_address: string | null;
  working_hours: string | null;

  // Social
  social_instagram: string | null;
  social_facebook: string | null;
  social_twitter: string | null;
  social_youtube: string | null;
  social_pinterest: string | null;
  social_linkedin: string | null;

  // Home & content
  home_hero: HeroSlide[];
  home_brand_story: any;
  home_newsletter: any;
  home_contact: any;
  about_page: any;
  contact_page: any;
  shipping_policy: string | null;
  return_policy: string | null;
  refund_policy: string | null;
  terms_conditions: string | null;
  privacy_policy: string | null;

  // AI
  ai_enabled: boolean;
  ai_welcome_message: string | null;
  ai_name: string | null;

  // Commerce
  cod_enabled: boolean;
  free_shipping_threshold: number;
  default_shipping_amount: number;
}