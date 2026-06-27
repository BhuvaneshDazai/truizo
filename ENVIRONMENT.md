# Environment Variables Reference

Copy `.env.example` to `.env.local` and fill in values. **Never commit `.env.local` to git.**

---

## Supabase (Required)

| Variable | Public/Private | Description |
|----------|---------------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Your project's URL, e.g. `https://abcdefg.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | The `anon` / `public` role API key. Safe in browser — limited by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | **Private** | The `service_role` key. Bypasses RLS. **Server-side ONLY.** Never expose to browser |

**Where to find**: Supabase Dashboard → Settings → API

---

## Razorpay (Required for payments)

| Variable | Public/Private | Description |
|----------|---------------|-------------|
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public | e.g. `rzp_live_xxxxx` or `rzp_test_xxxxx` |
| `RAZORPAY_KEY_SECRET` | **Private** | Server-side secret for order creation + signature verification |
| `RAZORPAY_WEBHOOK_SECRET` | **Private** | Webhook signing secret (from Razorpay dashboard webhook config) |

**Where to find**: Razorpay Dashboard → Settings → API Keys / Webhooks

---

## App (Required)

| Variable | Public/Private | Description |
|----------|---------------|-------------|
| `NEXT_PUBLIC_APP_URL` | Public | Full URL of your deployed site, e.g. `https://truizo.com`. Used for OG tags, redirect URLs, emails |
| `NEXT_PUBLIC_BRAND_NAME` | Public | Brand name shown in UI (defaults to `Truizo`) |

---

## AI (Optional)

| Variable | Public/Private | Description |
|----------|---------------|-------------|
| `NEXT_PUBLIC_AI_ENABLED` | Public | `true` or `false` — show/hide AI assistant widget |
| `OPENAI_API_KEY` | **Private** | Not used by default (self-hosted AI). Reserved for future LLM integration |

---

## WhatsApp (Optional)

| Variable | Public/Private | Description |
|----------|---------------|-------------|
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public | Phone number with country code, no `+` or spaces, e.g. `919876543210` |

---

## Analytics (Optional)

| Variable | Public/Private | Description |
|----------|---------------|-------------|
| `NEXT_PUBLIC_GA_ID` | Public | Google Analytics 4 measurement ID, e.g. `G-XXXXXXXXXX` |
| `NEXT_PUBLIC_META_PIXEL_ID` | Public | Meta (Facebook) Pixel ID |
| `NEXT_PUBLIC_GTM_ID` | Public | Google Tag Manager ID |

---

## Email (Optional — for transactional emails)

The platform currently uses Supabase Auth's built-in emails. For custom transactional emails (order confirmations, shipping updates), add:

| Variable | Public/Private | Description |
|----------|---------------|-------------|
| `RESEND_API_KEY` | **Private** | Resend.com API key (recommended) |
| `EMAIL_FROM` | **Private** | `orders@truizo.com` (must be verified domain) |

Then create an API route at `/api/email/send` that uses Resend.

---

## Storage (Optional)

For larger files or backups:

| Variable | Public/Private | Description |
|----------|---------------|-------------|
| `AWS_ACCESS_KEY_ID` | **Private** | For S3-compatible storage |
| `AWS_SECRET_ACCESS_KEY` | **Private** | |
| `AWS_REGION` | **Private** | e.g. `ap-south-1` |
| `AWS_BUCKET` | **Private** | |

Supabase Storage is included and sufficient for most use cases.

---

## Security Notes

1. **Never prefix a secret with `NEXT_PUBLIC_`** — that exposes it to the browser bundle.
2. **The service role key bypasses ALL RLS.** Use it only in API routes, never pass to client components.
3. **Rotate keys** if you suspect leak: Supabase → Settings → API → Roll. Razorpay → Settings → API Keys → Revoke.
4. **Vercel environment variables**:
   - Set per-environment: Production / Preview / Development
   - Use `vercel env pull` to sync to local `.env.local`

---

## Local vs Production

| Variable | Local | Production |
|----------|-------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Same project OK, or a dev project | Production project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same | Production |
| `SUPABASE_SERVICE_ROLE_KEY` | Same | Production |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | `rzp_test_...` | `rzp_live_...` |
| `RAZORPAY_KEY_SECRET` | Test secret | Live secret |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | `https://truizo.com` |

---

## Verifying Configuration

After setting env vars:
```bash
# Local
npm run dev
# Visit / and /admin/login — should load without console errors

# Production (Vercel)
vercel env ls
# Then check Vercel function logs after first deploy
```
