'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/server';

export async function getCategoryBySlug(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase.from('categories').select('*').eq('slug', slug).eq('is_active', true).single();
  return data;
}

export async function getProductsServer(filters: any = {}) {
  const supabase = await createClient();
  let q = supabase.from('products').select('*, category:categories(*), variants:product_variants(*)').eq('is_active', true);
  if (filters.categoryId) q = q.eq('category_id', filters.categoryId);
  if (filters.minPrice !== undefined) q = q.gte('price', filters.minPrice);
  if (filters.maxPrice !== undefined) q = q.lte('price', filters.maxPrice);
  const { data } = await q.limit(filters.limit || 100);
  return data || [];
}