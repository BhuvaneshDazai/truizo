# Deployment Guide — Truizo

This guide walks you through deploying Truizo to production on Vercel with Supabase and Razorpay configured for live payments.

---

## 1. Pre-Deployment Checklist

- [ ] All features tested locally (`npm run dev`)
- [ ] Production build succeeds (`npm run build`)
- [ ] No TypeScript errors (`npm run type-check`)
- [ ] No ESLint errors (`npm run lint`)
- [ ] Git repository initialized and committed
- [ ] Domain purchased (optional but recommended for branding)

---

## 2. Supabase Production Setup

### 2.1 Create production project
1. Go to https://supabase.com/dashboard
2. **New project** → name `truizo-prod` → choose region closest to your customers (`ap-south-1` Mumbai recommended for India)
3. Set a strong database password (save it securely — you'll need it for psql access)
4. Wait ~2 minutes for provisioning

### 2.2 Apply schema
1. In your new project → **SQL Editor** → **New query**
2. Open `supabase/complete_schema.sql` from this repo
3. Paste the entire contents → **Run** (takes ~10 seconds)
4. New query → paste `supabase/seed.sql` → **Run**

### 2.3 Set up Storage buckets
1. **Storage** → **New bucket**:
   - `products` — Public bucket (for product images/videos)
   - `media` — Public bucket (for homepage banners, brand assets)
2. (Optional) Set file size limits: **Settings → Storage → 10 MB upload size limit**

### 2.4 Configure Auth
1. **Authentication → URL Configuration**:
   - Site URL: `https://your-domain.com` (or Vercel URL initially)
   - Redirect URLs: add `https://your-domain.com/**`
2. **Authentication → Providers**:
   - Enable **Email** (required)
   - Enable **Google** (optional — see below)
   - Enable **Phone** (optional — for OTP login)

#### Enable Google OAuth (optional)
1. Create OAuth credentials at https://console.cloud.google.com/apis/credentials
2. Authorized redirect URI: `https://<your-supabase-url>/auth/v1/callback`
3. Copy Client ID and Secret to Supabase → **Authentication → Providers → Google**

### 2.5 Get your API keys
1. **Settings → API**:
   - **Project URL** → save as `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → save as `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → save as `SUPABASE_SERVICE_ROLE_KEY` ⚠️ server-only, never expose

### 2.6 Create admin user
1. Sign up via your storefront's `/register` page (use your real email)
2. In Supabase **SQL Editor**, run:
```sql
UPDATE users SET role = 'admin' WHERE email = 'you@yourdomain.com';
INSERT INTO admins (user_id, role, is_active)
SELECT id, 'super_admin', true FROM users WHERE email = 'you@yourdomain.com'
ON CONFLICT (user_id) DO NOTHING;
```
3. Log in at `https://your-domain.com/admin/login`

### 2.7 Configure database backups (recommended)
- **Settings → Database → Backups**: Enable daily backups (Pro plan)
- Free tier: point-in-time recovery available up to 7 days

---

## 3. Razorpay Production Setup

### 3.1 Activate your account
1. Go to https://dashboard.razorpay.com
2. Complete KYC (PAN, bank account, business proof)
3. Activation takes 24-48 hours

### 3.2 Generate Live API keys
1. Switch from **Test Mode** to **Live Mode** (top-right toggle)
2. **Settings → API Keys → Generate Live Key**
3. Copy:
   - **Key ID** (`rzp_live_...`) → `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - **Key Secret** → `RAZORPAY_KEY_SECRET`

### 3.3 Set up webhooks
1. **Settings → Webhooks → Add New Webhook**
2. **Webhook URL**: `https://your-domain.com/api/razorpay/webhook`
3. **Active Events**: select all `payment.*` and `order.*` events
4. **Secret**: generate or paste one → save as `RAZORPAY_WEBHOOK_SECRET`
5. After creating, copy the webhook signing secret (different from the API secret) into your env vars

### 3.4 Enable payment methods
1. **Settings → Payment Methods**:
   - ✅ Cards (Visa, Mastercard, Rupay, Amex)
   - ✅ UPI (GPay, PhonePe, Paytm, BHIM)
   - ✅ Net Banking (all major banks)
   - ✅ Wallets (Paytm, Mobikwik, etc.)
   - ✅ EMI (optional)
   - ✅ Cash on Delivery (configure separately)

---

## 4. Deploy to Vercel

### 4.1 Option A — Vercel Dashboard (recommended for first deploy)

1. Push your code to GitHub/GitLab/Bitbucket
2. Go to https://vercel.com/new
3. **Import** your repository
4. **Configure Project**:
   - Framework Preset: **Next.js** (auto-detected)
   - Root Directory: `./` (leave default)
   - Build Command: `next build` (default)
   - Install Command: `npm install` (default)
   - Output Directory: leave default

5. **Environment Variables** — paste each one:
   ```
   NEXT_PUBLIC_SUPABASE_URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY
   NEXT_PUBLIC_RAZORPAY_KEY_ID
   RAZORPAY_KEY_SECRET
   RAZORPAY_WEBHOOK_SECRET
   NEXT_PUBLIC_APP_URL            (your future Vercel URL or custom domain)
   NEXT_PUBLIC_BRAND_NAME         (Truizo)
   NEXT_PUBLIC_WHATSAPP_NUMBER    (e.g. 919876543210)
   NEXT_PUBLIC_AI_ENABLED         (true)
   ```
   ⚠️ Do NOT commit these to git.

6. Click **Deploy** — first build takes ~3-5 minutes
7. After deploy, copy your Vercel URL (e.g. `https://truizo.vercel.app`)

### 4.2 Option B — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel
# Follow prompts, accept defaults
vercel env add NEXT_PUBLIC_SUPABASE_URL production
# Repeat for each variable
vercel --prod
```

### 4.3 Add custom domain (optional)

1. Vercel → **Project → Settings → Domains**
2. Add `yourdomain.com` and `www.yourdomain.com`
3. Update DNS as instructed (A record or CNAME)
4. SSL is auto-provisioned

### 4.4 Post-deploy configuration

After first deploy:
1. Update `NEXT_PUBLIC_APP_URL` env var to your real URL (Vercel → Settings → Environment Variables → edit → redeploy)
2. Update Supabase **Auth URL Configuration** (Site URL + Redirect URLs) to use real URL
3. Update Razorpay webhook URL to point to production

---

## 5. Performance & Scaling

### 5.1 Image optimization
Already configured via `next/image` with allowed remote patterns (Supabase, Unsplash, your CDN).

### 5.2 Edge functions / caching
For high traffic, consider:
- **ISR (Incremental Static Regeneration)** on product pages
- **Edge runtime** for AI chat endpoint (low latency)
- **Vercel KV / Upstash Redis** for cart/session caching at scale

### 5.3 Rate limiting (recommended for production)
Add Upstash Redis for rate-limiting:
```bash
npm install @upstash/ratelimit @upstash/redis
```
Wrap API routes (`/api/orders/create`, `/api/ai/chat`) with `Ratelimit.slidingWindow(10, '1 m')`.

### 5.4 Monitoring
- **Vercel Analytics**: enable in project settings (free for basic metrics)
- **Sentry** (optional): `npm install @sentry/nextjs`
- **Log drains**: Vercel → Settings → Integrations → Logtail/Datadog

### 5.5 Database connection pooling
For serverless (Vercel), Supabase recommends using the pooler connection string for high-concurrency:
- Get it from Supabase **Settings → Database → Connection Pooling → Transaction mode**
- Use it as `DATABASE_URL` in server-side code (replace direct connection)

---

## 6. CI/CD (Optional)

Add `.github/workflows/ci.yml`:
```yaml
name: CI
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run build
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
          SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.SUPABASE_SERVICE_ROLE_KEY }}
          NEXT_PUBLIC_RAZORPAY_KEY_ID: ${{ secrets.RAZORPAY_KEY_ID }}
          RAZORPAY_KEY_SECRET: ${{ secrets.RAZORPAY_KEY_SECRET }}
```

---

## 7. Going Live Checklist

- [ ] All env vars set in Vercel (production scope)
- [ ] `NEXT_PUBLIC_APP_URL` points to real domain
- [ ] Razorpay is in **Live Mode** with KYC complete
- [ ] Razorpay webhook URL points to production
- [ ] Supabase Auth URLs configured for production domain
- [ ] Admin user created and tested
- [ ] Test order placed end-to-end with real payment
- [ ] Test refund flow
- [ ] Test COD order (if enabled)
- [ ] Email templates customized (Supabase → Auth → Templates)
- [ ] Privacy policy and Terms pages reviewed and accurate
- [ ] GST details in invoice settings (Razorpay → Tax Settings)
- [ ] SSL certificate active (Vercel auto)
- [ ] Custom domain DNS configured
- [ ] Sitemap and robots.txt configured (next-sitemap recommended)
- [ ] Google Search Console verified
- [ ] Analytics tracking (GA4, Meta Pixel, etc.) added

---

## 8. Rollback

Vercel keeps every deployment. To roll back:
1. Go to **Deployments** tab
2. Find a previous working deployment
3. Click ••• → **Promote to Production**

Database migrations are forward-only; use Supabase's migration tools for schema changes.

---

## 9. Support

If you hit issues:
- Check `/admin/settings` shows correct values
- Check Vercel function logs (real-time)
- Check Supabase logs (Database → Logs)
- Check Razorpay dashboard → Payments for transaction details

For platform bugs: file an issue at your internal tracker.
