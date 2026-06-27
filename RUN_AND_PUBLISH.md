# Run & Publish — Complete Guide

This guide takes you from a fresh checkout to a live production site.

**Part 1 — Run locally** (test on your computer)
**Part 2 — Publish to the internet** (deploy to Vercel)

---

## Table of Contents

- [Part 1: Run Locally](#part-1--run-locally-on-your-computer)
  - [Step 1 — Install prerequisites](#step-1--install-prerequisites)
  - [Step 2 — Set up Supabase](#step-2--set-up-supabase)
  - [Step 3 — Set up Razorpay](#step-3--set-up-razorpay)
  - [Step 4 — Configure environment](#step-4--configure-environment)
  - [Step 5 — Promote yourself to admin](#step-5--promote-yourself-to-admin)
  - [Step 6 — Start the app](#step-6--start-the-app)
- [Part 2: Publish to Production](#part-2--publish-to-production)
  - [Step 7 — Prepare for production](#step-7--prepare-for-production)
  - [Step 8 — Switch Supabase to production](#step-8--switch-supabase-to-production)
  - [Step 9 — Switch Razorpay to live mode](#step-9--switch-razorpay-to-live-mode)
  - [Step 10 — Deploy to Vercel](#step-10--deploy-to-vercel)
  - [Step 11 — Connect a custom domain](#step-11--connect-a-custom-domain)
  - [Step 12 — Post-launch checklist](#step-12--post-launch-checklist)
- [Ongoing Operations](#ongoing-operations)
- [Troubleshooting](#troubleshooting)

---

# Part 1 — Run Locally on Your Computer

You can do everything in this part in under 20 minutes.

---

## Step 1 — Install prerequisites

### 1a. Node.js 18 or higher
- Download: https://nodejs.org (LTS version)
- Verify: open a terminal and run `node --version` and `npm --version`

### 1b. Git
- Download: https://git-scm.com
- Verify: `git --version`

### 1c. (Optional) VS Code
- Download: https://code.visualstudio.com
- Has integrated terminal, syntax highlighting, debugging

---

## Step 2 — Set up Supabase

Supabase is your database + auth + file storage. The free tier is enough to start.

### 2a. Create an account and project
1. Go to https://supabase.com/dashboard
2. Sign up (GitHub login is fastest)
3. Click **New project**
4. Fill in:
   - **Name**: `truizo-dev` (or anything)
   - **Database password**: a strong password — **save this somewhere safe**
   - **Region**: choose **Mumbai (ap-south-1)** for Indian customers
5. Wait ~2 minutes for provisioning

### 2b. Apply the database schema
1. In your Supabase dashboard, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Open the file `supabase/complete_schema.sql` from this project in any text editor
4. Select all (`Ctrl+A`), copy, paste into Supabase
5. Click **Run** (bottom-right of the editor)
6. Wait for "Success. No rows returned" — takes 5–10 seconds

This creates 23 tables, RLS policies, triggers, and helper functions.

### 2c. Apply the seed data
1. In SQL Editor, click **New query** again
2. Open `supabase/seed.sql` from this project
3. Copy all → paste → click **Run**
4. Wait for "Success"

You now have 9 categories, 4 collections, 4 sample jackets, 2 coupons, 6 FAQs, 6 AI knowledge base entries, and default policy HTML.

### 2d. Create Storage buckets
Storage buckets hold your uploaded images and videos.

1. Click **Storage** in the left sidebar
2. Click **New bucket**
3. Create bucket named **`products`** → toggle **Public bucket** ON → click **Create**
4. Click **New bucket** again
5. Create bucket named **`media`** → toggle **Public bucket** ON → click **Create**

### 2e. Copy your API keys
1. Click **Settings** (gear icon at bottom-left) → **API**
2. You'll see three values you need:

| Value | Where it goes in `.env.local` |
|-------|-------------------------------|
| **Project URL** | `NEXT_PUBLIC_SUPABASE_URL` |
| **anon public** key | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| **service_role** key (click "Reveal" first) | `SUPABASE_SERVICE_ROLE_KEY` |

Keep this tab open — you'll paste these in Step 4.

---

## Step 3 — Set up Razorpay

Razorpay handles payments. The free test mode lets you try every payment method with fake money.

### 3a. Create a Razorpay account
1. Go to https://dashboard.razorpay.com
2. Sign up with email + phone
3. Skip KYC for now — you only need it for live mode

### 3b. Switch to Test Mode
- Top-right of the Razorpay dashboard, find the **Mode** toggle
- Make sure it shows **Test Mode** (orange/yellow)

### 3c. Generate test API keys
1. Go to **Settings** → **API Keys**
2. Click **Generate Test Key**
3. You'll see:

| Value | Where it goes in `.env.local` |
|-------|-------------------------------|
| **Key ID** (`rzp_test_...`) | `NEXT_PUBLIC_RAZORPAY_KEY_ID` |
| **Key Secret** | `RAZORPAY_KEY_SECRET` |

Copy these too.

---

## Step 4 — Configure environment

### 4a. Install Node packages
In a terminal, navigate to the project folder and run:
```bash
cd fashion-ecommerce
npm install
```

This takes 30–90 seconds the first time.

### 4b. Create `.env.local`
The project ships with `.env.example`. Make a working copy:

**macOS / Linux:**
```bash
cp .env.example .env.local
```

**Windows (Command Prompt):**
```cmd
copy .env.example .env.local
```

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env.local
```

### 4c. Fill in the values
Open `.env.local` in any text editor. Replace the placeholder values with the keys you copied from Supabase and Razorpay:

```env
# ─── Supabase ──────────────────────────────────────────────
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...

# ─── Razorpay (TEST mode) ──────────────────────────────────
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_AbCdEfGhIjK
RAZORPAY_KEY_SECRET=AbCdEfGhIjKlMnOpQrStUvWx

# ─── App ───────────────────────────────────────────────────
NEXT_PUBLIC_APP_URL=http://localhost:3000

# ─── WhatsApp (optional) ───────────────────────────────────
NEXT_PUBLIC_WHATSAPP_NUMBER=919876543210
```

Save the file.

> ⚠️ `.env.local` is git-ignored — your secrets stay private. **Never commit it to git.**

---

## Step 5 — Promote yourself to admin

You need to register a user first, then mark them as admin via SQL.

### 5a. Start the dev server
```bash
npm run dev
```

You should see:
```
  ▲ Next.js 14.2.15
  - Local:        http://localhost:3000
  - Ready in 3.2s
```

### 5b. Register your user
1. Open http://localhost:3000/register
2. Fill in name, email, password, phone
3. Submit — you'll be auto-logged in

### 5c. Promote to admin via Supabase
1. Go back to Supabase Dashboard → SQL Editor
2. New query, paste this (replace with **your** email):

```sql
UPDATE public.users
SET role = 'admin'
WHERE email = 'you@example.com';

INSERT INTO public.admins (user_id, role, is_active)
SELECT id, 'super_admin', true
FROM public.users
WHERE email = 'you@example.com'
ON CONFLICT (user_id) DO NOTHING;
```

3. Click **Run**

### 5d. Sign in to admin
1. Open http://localhost:3000/admin/login
2. Use the same email + password you registered with
3. You should see the admin dashboard

---

## Step 6 — Start the app

Your dev server is already running from Step 5a. Visit:

| URL | What it shows |
|-----|---------------|
| http://localhost:3000 | Storefront homepage |
| http://localhost:3000/shop | Product listing |
| http://localhost:3000/products/midnight-wool-overcoat | Sample product |
| http://localhost:3000/cart | Cart |
| http://localhost:3000/admin | Admin dashboard |
| http://localhost:3000/admin/products | Manage products |
| http://localhost:3000/admin/settings/branding | Set brand name, logo, SEO |

### Test a Razorpay payment (test mode)
1. Add a product to cart
2. Go to checkout, fill the address, click **Place Order**
3. Razorpay popup opens — use these test details:

| Field | Value |
|-------|-------|
| Card number | `4111 1111 1111 1111` |
| Expiry | any future date (e.g. `12/30`) |
| CVV | any 3 digits (e.g. `123`) |
| Name | anything |
| **UPI** | `success@razorpay` (succeeds) or `failure@razorpay` (fails) |

4. Complete payment → you'll land on the success page
5. Check Admin → Orders — your test order is there

### Stop the server
Press `Ctrl+C` in the terminal.

---

# Part 2 — Publish to Production

This part takes you from your laptop to a real live website that customers can visit.

---

## Step 7 — Prepare for production

### 7a. Local production build test
Make sure your code actually builds for production:
```bash
npm run build
```

If you see errors, fix them before deploying. Common ones:
- TypeScript errors → `npm run type-check`
- Lint errors → `npm run lint`

### 7b. Buy a domain (recommended)
Customers trust `yourbrand.com` more than `yourbrand.vercel.app`.

Pick a registrar:
- **Namecheap** — https://namecheap.com (cheap, good UI)
- **GoDaddy** — https://godaddy.com (popular)
- **Google Domains** (now Squarespace) — https://domains.google
- **Hostinger** — https://hostinger.com (cheapest)

Buy a `.com` or `.in` domain for ~₹700–₹1500/year.

### 7c. Push your code to GitHub
Vercel deploys directly from GitHub.

If you haven't initialized git yet:
```bash
git init
git add .
git commit -m "Initial commit: Truizo e-commerce"
```

Then create a new repo at https://github.com/new (private is fine), and:
```bash
git remote add origin https://github.com/YOUR_USERNAME/truizo.git
git branch -M main
git push -u origin main
```

---

## Step 8 — Switch Supabase to production

**Never** deploy using your development Supabase project. Create a separate production project.

### 8a. Create a production Supabase project
1. Supabase Dashboard → **New project**
2. Name: `truizo-prod`
3. Strong password (different from dev)
4. Region: **Mumbai (ap-south-1)**
5. Wait for provisioning

### 8b. Apply schema and seed
Same as Step 2:
1. SQL Editor → run `supabase/complete_schema.sql`
2. SQL Editor → run `supabase/seed.sql`
3. Storage → create `products` and `media` buckets (public)

### 8c. Configure Auth URLs
1. Supabase → **Authentication** → **URL Configuration**
2. Set **Site URL**: `https://your-brand.com` (or your Vercel URL for now)
3. Add **Redirect URLs**:
   - `https://your-brand.com/**`
   - `https://your-vercel-url.vercel.app/**`

### 8d. Configure custom email (optional but professional)
1. Supabase → **Authentication** → **Templates** — customize the confirmation, password reset emails
2. Or set up custom SMTP via **Settings → Auth → SMTP Settings**

### 8e. Copy production API keys
Same as Step 2e — these are the values you'll put in Vercel.

### 8f. Enable backups
- Free tier: 7 days of point-in-time recovery
- Pro tier ($25/mo): daily automated backups

---

## Step 9 — Switch Razorpay to live mode

Test mode works for development but takes fake money. Live mode takes real money.

### 9a. Complete KYC
1. Razorpay Dashboard → **Account & Settings** → **Profile**
2. Fill in:
   - Business name, PAN
   - Bank account (for settlements)
   - Business address
   - Cancelled cheque / bank statement
3. Upload required documents
4. Activation takes 24–48 hours

### 9b. Switch to Live Mode
- Toggle in top-right from **Test Mode** to **Live Mode**

### 9c. Generate Live API keys
1. **Settings** → **API Keys** → **Generate Live Key**
2. Copy:
   - **Key ID** (`rzp_live_...`) → `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - **Key Secret** → `RAZORPAY_KEY_SECRET`

### 9d. Configure payment methods
**Settings** → **Payment Methods** → enable:
- ✅ Cards (all networks)
- ✅ UPI
- ✅ Net Banking
- ✅ Wallets (Paytm, Mobikwik)
- ✅ EMI (optional)

### 9e. Set up webhook
1. **Settings** → **Webhooks** → **Add New Webhook**
2. **Webhook URL**: `https://your-brand.com/api/razorpay/webhook`
3. **Active Events**: select all `payment.*` and `order.*`
4. **Secret**: generate one → save it as `RAZORPAY_WEBHOOK_SECRET`
5. After saving, copy the webhook signing secret to your env vars

### 9f. Test a real transaction
Use your own card to place a small test order (₹1 product). Refund yourself immediately.

---

## Step 10 — Deploy to Vercel

Vercel is built by the same team as Next.js — it's the recommended hosting platform. Free tier works for most small stores.

### 10a. Create a Vercel account
1. Go to https://vercel.com/signup
2. Sign up with GitHub (easiest)

### 10b. Import your project
1. Go to https://vercel.com/new
2. Find your `truizo` repo in the list → click **Import**

### 10c. Configure the project
| Setting | Value |
|---------|-------|
| **Project Name** | `truizo` (becomes `truizo.vercel.app`) |
| **Framework Preset** | Next.js (auto-detected) |
| **Root Directory** | `./` |
| **Build Command** | `next build` (default) |
| **Install Command** | `npm install` (default) |
| **Output Directory** | leave default |

### 10d. Add environment variables

In the Vercel deploy screen, scroll down to **Environment Variables**. Add each one — **select all three environments (Production, Preview, Development)** unless a value differs:

```
NEXT_PUBLIC_SUPABASE_URL           = https://prod-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY      = eyJ... (production anon key)
SUPABASE_SERVICE_ROLE_KEY          = eyJ... (production service_role key)
NEXT_PUBLIC_RAZORPAY_KEY_ID        = rzp_live_...
RAZORPAY_KEY_SECRET                = live secret
RAZORPAY_WEBHOOK_SECRET            = webhook signing secret
NEXT_PUBLIC_APP_URL                = https://your-domain.com  (update after custom domain)
NEXT_PUBLIC_WHATSAPP_NUMBER        = 919876543210
```

> ⚠️ **Production-only vars** (use the **Production** checkbox only):
> - Razorpay keys (live)
> - Supabase production keys

### 10e. Deploy
Click **Deploy**. Wait 3–5 minutes. You'll see build logs streaming.

When it's done, you get a URL like `https://truizo.vercel.app`.

### 10f. Test the deployment
1. Visit `https://truizo.vercel.app`
2. Visit `https://truizo.vercel.app/admin/login`
3. Sign in with your admin credentials
4. Place a small test order

If anything breaks, check:
- **Vercel** → Project → **Logs** → **Functions** (real-time)
- **Supabase** → **Logs** → **Database** / **API**
- **Browser console** for frontend errors

---

## Step 11 — Connect a custom domain

`truizo.vercel.app` works but a real domain is professional.

### 11a. Add the domain to Vercel
1. Vercel → Project → **Settings** → **Domains**
2. Type your domain (e.g. `yourbrand.com`)
3. Click **Add**

Vercel shows you the DNS records you need to add.

### 11b. Update DNS at your registrar
Go to your domain registrar's DNS settings. Add:

| Type | Name | Value |
|------|------|-------|
| `A` | `@` | `76.76.21.21` |
| `CNAME` | `www` | `cname.vercel-dns.com` |

(Exact values come from Vercel's instructions screen — copy them exactly.)

DNS propagation takes 5 minutes to 48 hours (usually under 1 hour).

### 11c. SSL certificate
Vercel auto-provisions Let's Encrypt SSL — your site will work on HTTPS automatically within minutes of DNS resolving.

### 11d. Update env vars
Now that you have the real domain, update `NEXT_PUBLIC_APP_URL`:
1. Vercel → Project → **Settings** → **Environment Variables**
2. Edit `NEXT_PUBLIC_APP_URL` → set to `https://yourbrand.com`
3. Trigger a redeploy: **Deployments** tab → latest → **⋯** → **Redeploy**

### 11e. Update Supabase Auth URLs
1. Supabase → **Authentication** → **URL Configuration**
2. Update **Site URL** to `https://yourbrand.com`
3. Make sure the redirect URL includes your new domain

### 11f. Update Razorpay webhook
1. Razorpay → **Settings** → **Webhooks**
2. Edit the existing webhook → change URL to `https://yourbrand.com/api/razorpay/webhook`

---

## Step 12 — Post-launch checklist

Before announcing your store to the world, run through this:

### Security
- [ ] All Supabase production keys are in Vercel env vars (not committed to git)
- [ ] Razorpay is in **Live Mode** with KYC complete
- [ ] Webhook secret is configured and matches what's in env vars
- [ ] `.env.local` is in `.gitignore` (it is by default)
- [ ] Admin password is strong

### Configuration
- [ ] Admin → Settings → Branding — set real brand name, logo, favicon
- [ ] Admin → Settings → Contact — real email, phone, WhatsApp, address
- [ ] Admin → Settings → Shipping — free shipping threshold, COD toggle
- [ ] Admin → Settings → SEO — meta title, description, OG image
- [ ] Admin → Settings → AI — assistant name, welcome message
- [ ] Admin → Content — replace seed hero slides, brand story, newsletter copy
- [ ] Admin → FAQ — add real FAQs
- [ ] Admin → AI — add real knowledge base entries
- [ ] Admin → Policies — replace seed text with your real policies
- [ ] All hardcoded `truizo.com` emails in seed data replaced with your domain

### Functionality
- [ ] Homepage loads correctly
- [ ] Product listing filters work
- [ ] Product detail page shows images, variants, add-to-cart
- [ ] Cart works (add, update quantity, remove)
- [ ] Checkout creates order
- [ ] Razorpay payment completes successfully
- [ ] Order confirmation email arrives
- [ ] Admin order list shows the test order
- [ ] Admin can update order status
- [ ] Wishlist works
- [ ] User registration works
- [ ] AI assistant responds
- [ ] WhatsApp button opens chat
- [ ] Contact form submits

### Performance
- [ ] Run https://pagespeed.web.dev/ on your domain — aim for 90+ scores
- [ ] Check Lighthouse: Performance, Accessibility, SEO, Best Practices
- [ ] Test on mobile (Chrome DevTools → device toolbar)

### Discoverability
- [ ] Google Search Console: https://search.google.com/search-console — add your domain
- [ ] Submit sitemap (Next.js generates one at `/sitemap.xml`)
- [ ] Google Analytics: paste GA4 ID into Admin → Settings (if added) or Vercel env
- [ ] Meta Pixel (if you do Facebook/Instagram ads): same pattern
- [ ] Add your store to Google Business Profile if you have a physical location

### Legal
- [ ] Privacy Policy accurately describes your data practices
- [ ] Terms & Conditions are valid
- [ ] Return/Refund policy is clear
- [ ] GST number visible on invoices (set in Razorpay → Tax Settings)
- [ ] Business contact info is accurate

---

# Ongoing Operations

## Deploying updates

Every time you push to GitHub, Vercel auto-deploys.

```bash
git add .
git commit -m "Add new product category"
git push
```

Watch the deploy at https://vercel.com/dashboard. Production updates typically take 60–90 seconds.

## Rolling back

If a deploy breaks something:
1. Vercel → Project → **Deployments**
2. Find a previous working deployment
3. Click **⋯** → **Promote to Production**

Instant rollback. No database changes to undo (the rollback is just code).

## Database backups

### Supabase automatic backups
- **Free tier**: 7 days of point-in-time recovery
- **Pro tier ($25/mo)**: Daily backups retained for 7+ days

### Manual backup
```bash
# From your terminal — requires pg_dump and your database URL
# Get the URL from Supabase → Settings → Database → Connection string
pg_dump "postgresql://postgres:PASSWORD@db.PROJECT-REF.supabase.co:5432/postgres" > backup-2026-06-27.sql
```

### Restore from backup
```bash
psql "postgresql://postgres:PASSWORD@db.PROJECT-REF.supabase.co:5432/postgres" < backup-2026-06-27.sql
```

⚠️ Restore overwrites all data — only do this in emergencies.

## Monitoring

### Vercel Analytics
1. Project → **Analytics** tab (free, built-in)
2. Shows real users, page views, performance metrics

### Error tracking (recommended)
Install Sentry:
```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

Add `SENTRY_DSN` to Vercel env vars.

### Uptime monitoring
Free services that ping your site every minute:
- UptimeRobot — https://uptimerobot.com
- BetterStack — https://betterstack.com

---

# Troubleshooting

### "Build failed" on Vercel

Click into the build log. Common causes:
- TypeScript error → fix locally, push again
- Missing env var → check Vercel project settings
- Out-of-memory → upgrade Vercel plan or reduce build work

### "Payment succeeded but order shows pending"

Check the Razorpay webhook:
1. Razorpay → Payments → click the transaction → see event log
2. Vercel → Logs → Functions → search for `razorpay/webhook`
3. If webhook is failing, verify the webhook URL is `https://yourdomain.com/api/razorpay/webhook` and the secret matches

### "Can't log in to admin after deploy"

1. Verify your user has `role = 'admin'` in production Supabase
2. Verify a row exists in `admins` table for that user
3. Make sure `NEXT_PUBLIC_SUPABASE_URL` in Vercel points to your **production** project (not dev)

### "Images not loading on live site"

1. Check the image URLs — they must be public
2. If hosted on Supabase Storage: bucket must be **public**
3. If external: domain must be in `next.config.js` `images.remotePatterns`

### Custom domain not working after 24 hours

- DNS check: `dig yourdomain.com` (should return Vercel's IP `76.76.21.21`)
- If wrong: re-check DNS records at your registrar
- Try `dig www.yourdomain.com CNAME` — should return `cname.vercel-dns.com`

### "5xx Server Error" right after deploy

1. Vercel → Logs → Functions → find the error
2. Most common: env var missing or service-role key wrong
3. Try rolling back: **Deployments** → previous working one → **Promote to Production**

### Need to add another admin

In Supabase SQL Editor:
```sql
-- First, the user must register at /register
-- Then promote them:
UPDATE public.users SET role = 'admin' WHERE email = 'newadmin@example.com';

INSERT INTO public.admins (user_id, role, is_active)
SELECT id, 'admin', true
FROM public.users
WHERE email = 'newadmin@example.com'
ON CONFLICT (user_id) DO NOTHING;
```

They can now log in at `/admin/login`.

---

## Quick reference — what runs where

| Concern | Where it lives | Who manages it |
|---------|---------------|----------------|
| Code | GitHub repo | You |
| Hosting | Vercel | You (auto-deploys from GitHub) |
| Database | Supabase (Postgres) | You + Supabase |
| Auth | Supabase Auth | You + Supabase |
| File storage | Supabase Storage | You + Supabase |
| Payments | Razorpay | You + Razorpay |
| Email (optional) | Resend / Supabase SMTP | You + provider |
| Domain DNS | Your registrar (Namecheap, GoDaddy, etc.) | You |
| SSL | Vercel (automatic Let's Encrypt) | Vercel |
| Backups | Supabase (automatic, 7 days) | Supabase |

---

## You're live! 🎉

Your store is now accessible to anyone in the world at your custom domain.

Next steps:
1. Announce on social media
2. Set up your first ad campaign (Meta Ads, Google Ads)
3. Add more products via Admin → Products
4. Collect customer feedback and iterate
5. Read [`DEPLOYMENT.md`](./DEPLOYMENT.md) for deeper ops guidance
6. Read [`TROUBLESHOOTING.md`](./TROUBLESHOOTING.md) when things go wrong

Welcome to the live web. 🚀