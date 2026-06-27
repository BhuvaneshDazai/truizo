import { createClient } from './supabase/client';
import type { Database, WebsiteSettings } from './database.types';

const supabase = createClient();

export async function getSettings(): Promise<WebsiteSettings | null> {
  const { data, error } = await supabase
    .from('website_settings')
    .select('*')
    .eq('id', 1)
    .single();

  if (error) {
    console.error('Error fetching settings:', error);
    return null;
  }
  return data as WebsiteSettings;
}

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (error) return [];
  return data || [];
}

export async function getFeaturedCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .eq('is_featured', true)
    .order('display_order', { ascending: true });

  if (error) return [];
  return data || [];
}

export async function getCollections(type?: string) {
  let query = supabase
    .from('collections')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (type) query = query.eq('collection_type', type);

  const { data, error } = await query;
  if (error) return [];
  return data || [];
}

export async function getProducts(opts?: {
  limit?: number;
  categoryId?: string;
  categorySlug?: string;
  collectionId?: string;
  collectionSlug?: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  search?: string;
  sortBy?: 'price_asc' | 'price_desc' | 'newest' | 'popular' | 'rating';
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[];
  colors?: string[];
}) {
  let query = supabase
    .from('products')
    .select('*, category:categories(*), variants:product_variants(*)')
    .eq('is_active', true);

  if (opts?.categoryId) query = query.eq('category_id', opts.categoryId);
  if (opts?.categorySlug) {
    const { data: cat } = await supabase.from('categories').select('id').eq('slug', opts.categorySlug).single();
    if (cat) query = query.eq('category_id', cat.id);
  }
  if (opts?.isFeatured) query = query.eq('is_featured', true);
  if (opts?.isNewArrival) query = query.eq('is_new_arrival', true);
  if (opts?.isBestSeller) query = query.eq('is_best_seller', true);
  if (opts?.isTrending) query = query.eq('is_trending', true);
  if (opts?.search) query = query.textSearch('name', opts.search, { type: 'websearch' });
  if (opts?.minPrice !== undefined) query = query.gte('price', opts.minPrice);
  if (opts?.maxPrice !== undefined) query = query.lte('price', opts.maxPrice);

  // Sorting
  switch (opts?.sortBy) {
    case 'price_asc': query = query.order('price', { ascending: true }); break;
    case 'price_desc': query = query.order('price', { ascending: false }); break;
    case 'popular': query = query.order('total_sold', { ascending: false }); break;
    case 'rating': query = query.order('avg_rating', { ascending: false }); break;
    default: query = query.order('created_at', { ascending: false });
  }

  if (opts?.limit) query = query.limit(opts.limit);

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }

  let products = data || [];

  // Filter by collection (many-to-many)
  if (opts?.collectionId || opts?.collectionSlug) {
    let collectionId = opts.collectionId;
    if (!collectionId && opts.collectionSlug) {
      const { data: col } = await supabase.from('collections').select('id').eq('slug', opts.collectionSlug).single();
      collectionId = col?.id;
    }
    if (collectionId) {
      const { data: links } = await supabase
        .from('product_collections')
        .select('product_id')
        .eq('collection_id', collectionId);
      const ids = (links || []).map(l => l.product_id);
      products = products.filter(p => ids.includes(p.id));
    }
  }

  // Client-side variant filtering for sizes/colors (until we add array ops)
  if (opts?.sizes?.length || opts?.colors?.length) {
    products = products.filter(p => {
      const hasSize = !opts.sizes?.length || opts.sizes.some(s => p.sizes?.includes(s));
      const hasColor = !opts.colors?.length || opts.colors.some(c =>
        Array.isArray(p.colors) && (p.colors as any[]).some(pc => pc.name === c)
      );
      return hasSize && hasColor;
    });
  }

  return products;
}

export async function getProductBySlug(slug: string) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      variants:product_variants(*),
      reviews(*, user:users(full_name, avatar_url))
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error) return null;

  // Increment view count (fire and forget)
  await supabase.rpc('increment_view_count' as any, { product_id: data.id }).then(() => {});

  // Fetch collections for this product
  const { data: collectionLinks } = await supabase
    .from('product_collections')
    .select('collection:collections(*)')
    .eq('product_id', data.id);

  const collections = (collectionLinks || []).map((l: any) => l.collection).filter(Boolean);

  return { ...data, collections };
}

export async function getFAQ() {
  const { data, error } = await supabase
    .from('faq')
    .select('*, category:faq_categories(*)')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (error) return [];
  return data || [];
}

export async function getFeaturedReviews(limit = 6) {
  const { data, error } = await supabase
    .from('reviews')
    .select('*, user:users(full_name, avatar_url), product:products(name, slug, images)')
    .eq('is_approved', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) return [];
  return data || [];
}

export async function searchProducts(query: string, limit = 20) {
  if (!query || query.length < 2) return [];
  const { data, error } = await supabase
    .from('products')
    .select('id, name, slug, price, compare_at_price, images, slug')
    .eq('is_active', true)
    .or(`name.ilike.%${query}%,description.ilike.%${query}%,brand.ilike.%${query}%,tags.cs.{${query}}`)
    .limit(limit);
  if (error) return [];
  return data || [];
}

export async function subscribeNewsletter(email: string, source = 'website') {
  const { error } = await supabase
    .from('newsletter_subscriptions')
    .upsert({ email, is_subscribed: true, source }, { onConflict: 'email' });

  return { success: !error, error: error?.message };
}

export async function getAIKnowledgeBase() {
  const { data, error } = await supabase
    .from('ai_knowledge_base')
    .select('*')
    .eq('is_active', true)
    .order('priority', { ascending: false });

  if (error) return [];
  return data || [];
}

export async function createSupportTicket(ticket: {
  name: string; email: string; phone?: string; subject: string; message: string; category?: string; orderId?: string;
}) {
  const { data, error } = await supabase
    .from('support_tickets')
    .insert({
      name: ticket.name,
      email: ticket.email,
      phone: ticket.phone,
      subject: ticket.subject,
      message: ticket.message,
      category: ticket.category,
      order_id: ticket.orderId,
    })
    .select()
    .single();

  return { success: !error, data, error: error?.message };
}
