import { createBrowserClient } from '@supabase/ssr';

// We intentionally omit the <Database> generic so .from(...).select(...) returns `any`
// instead of `never`. The Database schema is dynamic (see supabase/migrations/) and the
// generated types would otherwise break every .select('*') / .insert({...}) call.
// Use the top-level interfaces (Product, Category, ...) when you need real types.
export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );