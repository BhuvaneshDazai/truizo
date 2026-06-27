# Truizo — Premium Indian Fashion E-Commerce

A production-ready, fully customizable luxury fashion e-commerce platform built with Next.js 14, TypeScript, Tailwind CSS, Supabase, and Razorpay.

> **Every image, banner, video, text, collection, category, contact detail, AI content, FAQ, policy page, homepage section and support content is editable from the Admin Panel — without touching code.**

---

## ✨ Features

### Storefront
- Luxury aesthetic with custom gold-accent theme, Playfair Display + Inter typography
- Custom animated cursor (desktop) with magnetic hover effects
- Hero banner carousel, marquee, animated reveals, GSAP + Framer Motion
- Product listing with filters (category, collection, size, color, price) + sorting
- Product detail with image + video gallery, zoom, variant selection
- Search with live results and recent searches
- Wishlist (persisted) and Cart (persisted) drawers
- Two-step checkout: address → payment
- Order confirmation + tracking + history
- Account dashboard: addresses, orders, wishlist
- AI Assistant floating chat widget
- WhatsApp floating button
- Mobile-first responsive design

### Admin Panel
- Secure admin login (separate from customer auth)
- Dashboard with KPI cards and recent orders
- Product CRUD with images/videos, variants (size × color), stock, tags
- Category and Collection management
- Order management with status updates and customer info
- Customer directory with lifetime value
- Coupon management
- Inventory overview with low-stock alerts
- Content editor for homepage, about, contact, all policies (HTML)
- FAQ manager (categories + questions)
- AI knowledge base + chat logs
- Support ticket inbox with replies and status
- Brand settings, contact info, social links, payment config

### Backend
- 23-table Postgres schema with RLS, triggers, and helper functions
- Server-side order creation with stock validation and atomic decrement
- Razorpay integration with HMAC-SHA256 signature verification
- Self-hosted AI chat (keyword/intent matching against KB)
- Newsletter subscriptions with admin-editable copy
- Support tickets with public submission and admin replies

---

## 🧱 Tech Stack

| Layer | Technology |
|------|------------|
| Framework | Next.js 14 (App Router, RSC + Client) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS + custom luxury tokens |
| Animation | Framer Motion + GSAP |
| UI Primitives | Radix UI |
| State | Zustand (with localStorage persist) |
| Data | TanStack React Query + Server Actions |
| Backend / DB | Supabase (Postgres + Auth + Storage + RLS) |
| Payments | Razorpay (UPI, Cards, NetBanking, Wallets, COD) |
| Validation | Zod |
| Forms | react-hook-form |
| Toasts | react-hot-toast |
| Icons | lucide-react |

---

## 📁 Project Structure

```
fashion-ecommerce/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (storefront pages)
│   │   ├── admin/                    # Protected admin panel
│   │   │   ├── ai/                   # AI knowledge base + chat logs
│   │   │   ├── categories/           # Category CRUD
│   │   │   ├── collections/          # Collection CRUD
│   │   │   ├── content/              # Homepage/about/policy editor
│   │   │   ├── coupons/              # Coupon CRUD
│   │   │   ├── customers/            # Customer directory
│   │   │   ├── faq/                  # FAQ CRUD
│   │   │   ├── inventory/            # Stock overview
│   │   │   ├── login/                # Admin login
│   │   │   ├── orders/               # Order management
│   │   │   ├── products/             # Product CRUD
│   │   │   ├── settings/             # Brand / contact / payment
│   │   │   └── support/              # Support tickets
│   │   └── api/                      # API routes (orders, razorpay, ai)
│   ├── components/                   # UI components
│   │   ├── ui/                       # Primitive UI components
│   │   ├── layout/                   # Header, footer, cart drawer
│   │   ├── home/                     # Home page sections
│   │   ├── product/                  # Product card, gallery, info
│   │   ├── admin/                    # Admin sidebar, layouts
│   │   ├── ai/                       # AI assistant widget
│   │   └── cursor/                   # Custom cursor
│   ├── lib/
│   │   ├── supabase/                 # client.ts, server.ts, middleware.ts
│   │   ├── actions.ts                # Public server actions
│   │   ├── database.types.ts         # Generated DB types
│   │   ├── utils.ts                  # Helpers (formatPrice, etc.)
│   │   └── razorpay.ts               # Checkout loader
│   ├── store/
│   │   ├── cart.ts                   # Cart + wishlist Zustand store
│   │   └── ui.ts                     # UI state (search, mobile menu)
│   ├── hooks/                        # Custom hooks
│   └── middleware.ts                 # Auth route protection
├── supabase/
│   ├── complete_schema.sql           # 23 tables, RLS, triggers
│   └── seed.sql                      # Sample data
├── public/                           # Static assets
├── .env.example                      # Environment variable template
├── next.config.js
├── tailwind.config.ts
├── vercel.json                       # Vercel deployment config
└── package.json
```

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 18+ and npm
- A [Supabase](https://supabase.com) account (free tier works)
- A [Razorpay](https://razorpay.com) account (test mode is free)

### 2. Clone & install
```bash
git clone <your-repo-url> fashion-ecommerce
cd fashion-ecommerce
npm install
```

### 3. Set up Supabase
1. Create a new Supabase project at https://supabase.com/dashboard
2. Go to **SQL Editor** → New query
3. Paste and run `supabase/complete_schema.sql` (creates 23 tables, RLS, triggers, functions)
4. Paste and run `supabase/seed.sql` (inserts sample data: categories, products, FAQs, AI KB, policies)
5. Go to **Storage** → Create buckets: `products` (public), `media` (public)
6. Go to **Settings → API** and copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server-only — never expose)

### 4. Create your first admin user
After running the schema, you need to make yourself an admin. In Supabase SQL Editor:
```sql
-- First, register a user via the storefront /register page or Supabase Auth dashboard.
-- Then promote them to admin:
UPDATE users
SET role = 'admin'
WHERE email = 'you@example.com';

INSERT INTO admins (user_id, role, is_active)
SELECT id, 'super_admin', true FROM users WHERE email = 'you@example.com'
ON CONFLICT (user_id) DO NOTHING;
```

### 5. Set up Razorpay
1. Sign up at https://dashboard.razorpay.com
2. Switch to **Test Mode** (toggle at top)
3. Go to **Settings → API Keys** → Generate Test Key
4. Copy:
   - Key ID → `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - Key Secret → `RAZORPAY_KEY_SECRET`
5. (Optional) Set up webhook at **Settings → Webhooks** → URL: `https://your-domain.com/api/razorpay/webhook` → Secret → `RAZORPAY_WEBHOOK_SECRET`

### 6. Configure environment
```bash
cp .env.example .env.local
```
Edit `.env.local` with the values from steps 3 and 5.

### 7. Run locally
```bash
npm run dev
```
Visit:
- Storefront: http://localhost:3000
- Admin: http://localhost:3000/admin/login

### 8. Build for production
```bash
npm run build
npm start
```

---

## 🌐 Deployment to Vercel

### Option A — Vercel CLI
```bash
npm i -g vercel
vercel login
vercel
```

### Option B — Git integration
1. Push to GitHub/GitLab/Bitbucket
2. Import at https://vercel.com/new
3. Framework preset: **Next.js** (auto-detected)
4. Add environment variables from your `.env.local` (see `.env.example`)
5. Deploy

### Post-deploy checklist
- Update `NEXT_PUBLIC_APP_URL` to your production URL
- Update Razorpay webhook URL to `https://your-domain.com/api/razorpay/webhook`
- In Supabase **Authentication → URL Configuration**:
  - Site URL: `https://your-domain.com`
  - Redirect URLs: add `https://your-domain.com/**`
- Switch Razorpay to **Live Mode** and update key variables

The included `vercel.json` already:
- Pins the build region to `bom1` (Mumbai — optimal for Indian customers)
- Pre-declares the required environment variables
- Uses `next build` and `next dev` correctly

---

## 🗄️ Database Schema (23 Tables)

| Table | Purpose |
|------|---------|
| `users` | Customer profiles (extends `auth.users`) |
| `admins` | Admin accounts with roles |
| `categories` | Product categories (Jackets, Hoodies, etc.) |
| `collections` | Curated collections (Winter Edit, New Arrivals, etc.) |
| `products` | Product catalog |
| `product_collections` | Many-to-many join |
| `product_variants` | Size × color × SKU × stock |
| `addresses` | Customer addresses |
| `orders` | Order header |
| `order_items` | Line items (snapshot of price) |
| `payments` | Payment records |
| `coupons` | Discount coupons |
| `wishlists` | User wishlist items |
| `reviews` | Product reviews with ratings |
| `inventory_logs` | Stock movement audit trail |
| `support_tickets` | Customer support tickets |
| `support_ticket_replies` | Threaded replies |
| `faq` | FAQ items |
| `faq_categories` | FAQ grouping |
| `website_settings` | Single-row table for all dynamic content |
| `ai_knowledge_base` | AI training entries |
| `ai_chat_logs` | AI conversation history |
| `newsletter_subscriptions` | Email list |

All tables have **RLS policies**:
- Public reads for active content only
- User-scoped writes for orders, wishlists, addresses
- Admin-only writes for products, categories, settings, KB, etc.
- `is_admin()` helper function checks role server-side

---

## 🎨 Admin Panel Guide

| Section | What you can edit |
|---------|-------------------|
| **Dashboard** | KPIs, recent orders, low-stock alerts |
| **Products** | Title, slug, description, images, videos, price, compare price, stock, variants (size × color × SKU), categories, collections, tags, badges, GST rate, SEO |
| **Categories** | Name, slug, image, description, parent (for subcategories), display order |
| **Collections** | Name, slug, cover image, description, season, products (drag-select) |
| **Orders** | Status (10 states), tracking ID, courier, notes, internal comments |
| **Customers** | Profile, addresses, order count, lifetime value |
| **Coupons** | Code, type (% or flat), value, min order, max discount, usage limit, per-user limit, expiry |
| **Inventory** | Stock overview, low/out filters, edit stock per variant |
| **Content** | Homepage hero slides, brand story, newsletter copy, contact page, about page, all 5 policy pages (HTML) |
| **FAQ** | Categories + questions/answers |
| **AI** | Knowledge base (title, question, answer, keywords, intent, priority) + chat logs |
| **Support** | Ticket inbox, view/reply, status workflow |
| **Settings** | Brand name/tagline/logo, contact details, WhatsApp, social links, shipping threshold, COD toggle, AI enable/name/welcome, SEO defaults |

**Every piece of text and imagery on the storefront is editable here.**

---

## 🔐 Security

- **Authentication**: Supabase Auth with JWT, refresh tokens, secure HTTP-only cookies (via `@supabase/ssr`)
- **Authorization**: Row-Level Security on every table; `is_admin()` function checked server-side
- **Route protection**: `src/middleware.ts` redirects unauthenticated users from `/admin/*` and `/account/*`
- **Payment security**: Server recalculates order totals from DB prices (client cannot manipulate), HMAC-SHA256 signature verification on Razorpay callbacks
- **Stock safety**: Atomic decrement + `inventory_logs` audit per item
- **Headers**: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` set on admin routes
- **Input validation**: Zod schemas on all server actions and API routes
- **Secrets**: `SUPABASE_SERVICE_ROLE_KEY` and `RAZORPAY_KEY_SECRET` are server-only (never `NEXT_PUBLIC_*`)
- **Rate limiting**: Recommended to add Upstash Redis in production (see `DEPLOYMENT.md`)

---

## 🤖 AI Assistant

The AI assistant is **self-hosted** (no OpenAI dependency, no per-message cost). It uses:
- Keyword + intent matching against the `ai_knowledge_base` table
- Built-in intents: `track_order` (queries user's orders), `recommend`, `product_search`, `sizing`, `cod`, `shipping`, `return`
- Fallback message drawn from `website_settings.ai_welcome_message`
- Every conversation is logged to `ai_chat_logs` for review

To teach the AI a new answer: **Admin → AI → Add Entry**.

---

## 💳 Payments

- **Test mode**: Use Razorpay test cards (e.g. `4111 1111 1111 1111`, any future expiry, any CVV)
- **UPI test**: Use Razorpay's test UPI IDs (`success@razorpay`, `failure@razorpay`)
- **COD**: Disabled by default; toggle in **Admin → Settings → Shipping**
- **Free shipping**: Configurable threshold in **Admin → Settings → Shipping**
- **Webhooks**: Set to your `/api/razorpay/webhook` for async payment status updates

---

## 🛠️ Common Tasks

### Add a new product category (e.g. Sneakers)
1. **Admin → Categories → Add**: Name `Sneakers`, slug `sneakers`, upload image
2. It immediately appears in the storefront nav and `/shop` filters. **No code change.**

### Add a new collection (e.g. Summer Drop 2026)
1. **Admin → Collections → Add**: Name `Summer Drop 2026`, slug `summer-drop-2026`, cover image, select products
2. It appears at `/collections` and on the homepage (if added to settings).

### Edit the hero banner
1. **Admin → Content** (or directly in `website_settings.home_hero_slides` JSON column)
2. Change copy, image URL, CTA — saves instantly.

### Teach the AI a new answer
1. **Admin → AI → Add Entry**
2. Title: `Track my order`, Intent: `track_order`, Question: `where is my order`, Answer: `I can help you track your order...`
3. Keywords (comma-separated): `track, where, status, shipping`

### Update shipping policy
1. **Admin → Content → Shipping tab**
2. Paste HTML or plain text. Saved instantly to `website_settings.shipping_policy`.

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| `Invalid API key` from Supabase | Check `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are correct |
| `new row violates row-level security policy` | You're inserting without proper RLS context; use the service-role client on the server |
| Razorpay popup doesn't open | Verify `NEXT_PUBLIC_RAZORPAY_KEY_ID` is set and the script loads (check console) |
| Payment succeeds but order stays "pending" | Check that `/api/razorpay/verify` is reachable; verify HMAC signature matches |
| Admin login fails | Ensure user has `role = 'admin'` in `users` table AND a row in `admins` table |
| Products not showing | Check `is_active = true` in products table |
| AI Assistant doesn't appear | `website_settings.ai_enabled` must be true (Settings → AI tab) |
| Images not loading | Add the domain to `next.config.js` → `images.remotePatterns` |
| Build fails on `Type error` | Run `npm run type-check` and fix reported lines |
| Custom cursor appears on mobile | It's hidden by `lg:block`; if you still see it, clear browser cache |

---

## 📜 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server on `localhost:3000` |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint check |
| `npm run type-check` | TypeScript check (no emit) |

---

## 📄 License

Proprietary — for Truizo internal use. All rights reserved.

---

## 🙏 Credits

Built with:
- [Next.js](https://nextjs.org) by Vercel
- [Supabase](https://supabase.com) — open-source Firebase alternative
- [Razorpay](https://razorpay.com) — Indian payments
- [Tailwind CSS](https://tailwindcss.com)
- [Radix UI](https://radix-ui.com) — accessible primitives
- [Framer Motion](https://framer.com/motion) + [GSAP](https://gsap.com)

---

**For deployment walkthrough, see [`DEPLOYMENT.md`](./DEPLOYMENT.md).**
**For environment variables reference, see [`ENVIRONMENT.md`](./ENVIRONMENT.md).**
