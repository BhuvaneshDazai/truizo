# Troubleshooting Guide

Solutions to common issues encountered when running, building, or deploying Truizo.

---

## Build Errors

### `Module not found: Can't resolve '@/...'`
- Check `tsconfig.json` has `"paths": { "@/*": ["./src/*"] }`
- Run `npm install` to refresh
- Restart your editor's TypeScript server

### `Type error: ... is not assignable to type ...`
- Run `npm run type-check` for the full list
- Check that DB types in `src/lib/database.types.ts` match the actual schema
- After schema changes, regenerate types: `npx supabase gen types typescript --project-id <id> > src/lib/database.types.ts`

### `Image hostname not configured`
- Add the domain to `next.config.js` → `images.remotePatterns`
- Supabase Storage URLs: `{project-ref}.supabase.co`
- Custom CDN: `cdn.yourdomain.com`

### Build hangs at "Collecting page data"
- Usually an infinite loop in a server component or a slow Supabase query
- Check `getSettings()` and `getProducts()` server actions for N+1 queries
- Reduce homepage `revalidate` to a higher number if needed

---

## Runtime Errors

### `supabase.auth.getSession() returns null on server`
- Cookie not being read — check `src/lib/supabase/server.ts` uses `cookies()` correctly
- Ensure `src/middleware.ts` runs and refreshes session cookies
- Clear browser cookies, then sign in again

### `new row violates row-level security policy`
- Inserting via the browser client without proper RLS context
- Use a server-side API route with `SUPABASE_SERVICE_ROLE_KEY` for admin writes, OR
- Add an explicit policy allowing the operation for the user's role

### `permission denied for table ...`
- The user is anonymous but the policy requires `auth.uid()`
- Sign in first, or set the table to public read in its policy

### AI assistant says nothing / always returns fallback
- Make sure `ai_knowledge_base` table has rows with `is_active = true`
- Check that keywords in the KB match the words customers use
- Verify the user message contains recognizable keywords — view **Admin → AI → Recent Conversations** to see real queries

### Razorpay popup doesn't open
1. Check browser console for `Razorpay is not defined`
   - Means the script didn't load — likely network issue or CSP block
2. Verify `NEXT_PUBLIC_RAZORPAY_KEY_ID` is set (Test keys start with `rzp_test_`)
3. Check that you're not in an iframe / cross-origin context blocking it

### Payment succeeds but order stays `pending`
- `/api/razorpay/verify` is failing
- Check Vercel function logs for the HMAC error
- Verify `RAZORPAY_KEY_SECRET` matches the key ID
- Make sure webhook is set up (handles async events)

### `Invalid signature` on Razorpay verify
- `RAZORPAY_KEY_SECRET` is wrong or has trailing whitespace
- Use `process.env.RAZORPAY_KEY_SECRET!.trim()` if needed
- Confirm you're using the same Razorpay account (test keys don't work in live mode and vice versa)

---

## Database Errors

### `relation "users" does not exist`
- `complete_schema.sql` did not run fully — check SQL Editor output
- Re-run the schema

### `function is_admin() does not exist`
- Schema was run partially. Re-run `complete_schema.sql` entirely
- Or manually: `CREATE OR REPLACE FUNCTION public.is_admin() ...`

### Slow queries on `products`
- Ensure indexes exist:
  ```sql
  CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
  CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
  CREATE INDEX IF NOT EXISTS idx_products_created ON products(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_product_variants_product ON product_variants(product_id);
  ```

### `duplicate key value violates unique constraint` on order creation
- Two requests trying to create the same order number
- The trigger `generate_order_number()` should make this impossible — if it happens, the trigger isn't installed

---

## Admin Panel Issues

### Can't log in to /admin
1. Confirm you ran the SQL to set `role = 'admin'` on your user
2. Confirm a row exists in `admins` table for that user
3. Try resetting your password via the storefront's `/forgot-password` flow, then re-try

### Admin sidebar shows but pages are blank
- Browser console errors — usually a Supabase query returning 500
- Check that the relevant table exists and has columns matching the query

### Products save but images don't show
- Image URL not publicly accessible
- If uploading to Supabase Storage: ensure bucket is **Public**
- If using external CDN: add domain to `next.config.js` `remotePatterns`

### Inventory counts don't match
- Trigger `sync_variant_stock()` should auto-update `products.stock` from variants
- If counts diverge, run: `UPDATE products p SET stock = (SELECT COALESCE(SUM(stock), 0) FROM product_variants WHERE product_id = p.id);`

---

## Deployment Issues

### Vercel build fails: `Error: supabaseUrl is required`
- Env vars not set in Vercel → Settings → Environment Variables
- Re-deploy after adding

### Vercel build succeeds but site shows 500
- Check Vercel → Logs → Functions for runtime errors
- Most common: `cookies()` being called outside a request context

### Custom domain not working
- DNS propagation takes up to 48 hours (usually <1 hour with Vercel)
- Verify with `dig yourdomain.com` — should return `76.76.21.21` (Vercel)

### Razorpay webhook returns 401 in production
- Webhook URL not registered in Razorpay dashboard
- Or `RAZORPAY_WEBHOOK_SECRET` doesn't match the one in Razorpay
- Test with Razorpay's webhook test tool first

---

## Performance

### Homepage feels slow
- Reduce the number of sections in `website_settings` (currently ~10)
- Add `export const revalidate = 300` to home page (regenerate every 5 min)
- Consider converting large product lists to server components only

### Product images loading slowly
- Use Supabase's image transformation: append `?width=800&height=1000&resize=cover`
- Or use `next/image` with explicit `sizes` attribute

### Search is slow
- For >1000 products, switch to Postgres full-text search:
  ```sql
  CREATE INDEX idx_products_search ON products USING GIN (to_tsvector('english', name || ' ' || description));
  ```

---

## AI Chat Issues

### AI returns generic fallback for everything
- KB entries need to be specific with clear keywords
- Use **Admin → AI → Chat Logs** to see real user queries and improve KB
- Add more entries covering common intents: shipping, returns, sizing, products

### AI doesn't know about specific products
- The `recommend` intent queries active products from DB
- Make sure `is_active = true` on products you want recommended
- Add product-specific KB entries for popular items

---

## Customer-Facing Issues

### Customer can't sign up
- Check Supabase **Auth → Providers** has Email enabled
- Check email templates are configured (or use built-in)
- If using custom SMTP, verify credentials

### Order confirmation email not received
- Default: Supabase Auth sends confirmation email
- Custom order emails require Resend setup (see `ENVIRONMENT.md`)
- Check spam folder; verify `EMAIL_FROM` domain SPF/DKIM

### Wishlist disappears after refresh
- Wishlist is per-user when logged in; not persisted for guests
- Make sure user is logged in (the cart store shows wishlist merged from Supabase)

---

## Mobile Issues

### Custom cursor shows on mobile
- It should be hidden via `lg:block` (only shows at `1024px+`)
- If you see it: clear Tailwind cache, rebuild
- Or check that `body { cursor: none }` is inside a media query

### Hero banner image too small on mobile
- Use `next/image` with `sizes="100vw"` and `fill` with `object-cover`
- Provide separate mobile/desktop images via the `home_hero_slides` JSON

---

## When All Else Fails

1. **Check the logs**:
   - Vercel: Project → Logs → Functions
   - Supabase: Logs → Database / API
   - Razorpay: Dashboard → Payments → click transaction

2. **Test the simplest reproduction**:
   - Does it work on `/admin/login`?
   - Does a guest checkout work?
   - Does the seed data display correctly?

3. **Reset to known good state**:
   - Re-run `supabase/seed.sql` (it uses `ON CONFLICT` so it's safe to re-run)
   - `rm -rf .next && npm run build`

4. **File an issue** with:
   - Steps to reproduce
   - Expected vs actual behavior
   - Browser, OS, screen size
   - Relevant logs (Supabase, Vercel, browser console)
