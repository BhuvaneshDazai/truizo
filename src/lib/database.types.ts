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

export interface Database {
  public: {
    Tables: {
      users: { Row: { id: string; email: string; full_name: string | null; phone: string | null; avatar_url: string | null; date_of_birth: string | null; gender: string | null; is_active: boolean; email_verified: boolean; last_login_at: string | null; created_at: string; updated_at: string } };
      admins: { Row: { id: string; email: string; full_name: string; role: AdminRole; is_active: boolean; avatar_url: string | null; permissions: Json; last_login_at: string | null; created_at: string; updated_at: string } };
      categories: { Row: { id: string; name: string; slug: string; description: string | null; image_url: string | null; banner_url: string | null; parent_id: string | null; display_order: number; is_active: boolean; is_featured: boolean; seo_title: string | null; seo_description: string | null; seo_keywords: string[] | null; created_at: string; updated_at: string } };
      collections: { Row: { id: string; name: string; slug: string; description: string | null; image_url: string | null; banner_url: string | null; collection_type: CollectionType; season: string | null; year: number | null; is_active: boolean; is_featured: boolean; display_order: number; starts_at: string | null; ends_at: string | null; seo_title: string | null; seo_description: string | null; created_at: string; updated_at: string } };
      products: { Row: { id: string; name: string; slug: string; sku: string | null; short_description: string | null; description: string | null; price: number; compare_at_price: number | null; cost_price: number | null; currency: string; tax_rate: number; images: string[]; videos: string[]; category_id: string | null; brand: string | null; tags: string[] | null; material: string | null; care_instructions: string | null; sizes: string[]; colors: Json; size_chart: Json | null; is_active: boolean; is_featured: boolean; is_new_arrival: boolean; is_best_seller: boolean; is_trending: boolean; track_inventory: boolean; total_stock: number; low_stock_threshold: number; weight_grams: number | null; requires_shipping: boolean; free_shipping: boolean; seo_title: string | null; seo_description: string | null; seo_keywords: string[] | null; avg_rating: number; review_count: number; total_sold: number; view_count: number; metadata: Json; created_at: string; updated_at: string } };
      product_collections: { Row: { product_id: string; collection_id: string; display_order: number } };
      product_variants: { Row: { id: string; product_id: string; sku: string | null; size: string; color_name: string | null; color_hex: string | null; stock_quantity: number; reserved_quantity: number; price_adjustment: number; images: string[]; is_active: boolean; created_at: string; updated_at: string } };
      addresses: { Row: { id: string; user_id: string; label: string; full_name: string; phone: string; alternate_phone: string | null; address_line1: string; address_line2: string | null; landmark: string | null; city: string; state: string; pincode: string; country: string; address_type: string; is_default: boolean; created_at: string; updated_at: string } };
      orders: { Row: { id: string; order_number: string; user_id: string | null; email: string; phone: string; status: OrderStatus; payment_status: PaymentStatus; payment_method: PaymentMethod | null; subtotal: number; discount: number; coupon_discount: number; tax_amount: number; shipping_amount: number; total: number; currency: string; shipping_address_id: string | null; shipping_address: Json | null; billing_address: Json | null; coupon_id: string | null; coupon_code: string | null; notes: string | null; internal_notes: string | null; razorpay_order_id: string | null; razorpay_payment_id: string | null; razorpay_signature: string | null; tracking_number: string | null; tracking_url: string | null; shipped_at: string | null; delivered_at: string | null; cancelled_at: string | null; cancellation_reason: string | null; metadata: Json; created_at: string; updated_at: string } };
      order_items: { Row: { id: string; order_id: string; product_id: string | null; variant_id: string | null; product_name: string; product_image: string | null; sku: string | null; size: string | null; color_name: string | null; color_hex: string | null; quantity: number; unit_price: number; total_price: number; created_at: string } };
      payments: { Row: { id: string; order_id: string; razorpay_order_id: string | null; razorpay_payment_id: string | null; razorpay_signature: string | null; amount: number; currency: string; method: string | null; status: string | null; error_code: string | null; error_description: string | null; raw_response: Json | null; created_at: string } };
      coupons: { Row: { id: string; code: string; name: string; description: string | null; discount_type: DiscountType; discount_value: number; min_order_amount: number; max_discount_amount: number | null; usage_limit: number | null; usage_count: number; usage_per_user: number; starts_at: string; expires_at: string | null; is_active: boolean; applicable_categories: string[] | null; applicable_products: string[] | null; created_at: string; updated_at: string } };
      wishlists: { Row: { id: string; user_id: string; product_id: string; created_at: string } };
      reviews: { Row: { id: string; user_id: string | null; product_id: string; order_id: string | null; rating: number; title: string | null; comment: string | null; images: string[]; is_verified_purchase: boolean; is_approved: boolean; is_featured: boolean; helpful_count: number; created_at: string; updated_at: string } };
      inventory_logs: { Row: { id: string; product_id: string; variant_id: string | null; movement_type: InventoryMovementType; quantity_change: number; previous_stock: number; new_stock: number; reference_id: string | null; reference_type: string | null; notes: string | null; created_by: string | null; created_at: string } };
      support_tickets: { Row: { id: string; ticket_number: string; user_id: string | null; email: string; name: string; phone: string | null; subject: string; message: string; category: string | null; status: TicketStatus; priority: TicketPriority; assigned_to: string | null; order_id: string | null; created_at: string; updated_at: string; resolved_at: string | null } };
      support_ticket_replies: { Row: { id: string; ticket_id: string; user_id: string | null; admin_id: string | null; message: string; is_internal_note: boolean; attachments: string[] | null; created_at: string } };
      faq_categories: { Row: { id: string; name: string; slug: string; display_order: number; is_active: boolean; created_at: string } };
      faq: { Row: { id: string; category_id: string | null; question: string; answer: string; display_order: number; is_active: boolean; created_at: string; updated_at: string } };
      website_settings: { Row: any };
      ai_knowledge_base: { Row: { id: string; title: string; question: string; answer: string; category: string | null; keywords: string[] | null; intent: string | null; priority: number; is_active: boolean; created_at: string; updated_at: string } };
      ai_chat_logs: { Row: { id: string; user_id: string | null; session_id: string | null; user_message: string; ai_response: string; matched_kb_id: string | null; was_helpful: boolean | null; metadata: Json | null; created_at: string } };
      newsletter_subscriptions: { Row: { id: string; email: string; is_subscribed: boolean; source: string | null; subscribed_at: string; unsubscribed_at: string | null } };
      media_library: { Row: { id: string; filename: string; url: string; file_type: string; file_size: number | null; width: number | null; height: number | null; alt_text: string | null; folder: string; uploaded_by: string | null; created_at: string } };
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
  brand_name: string;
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
