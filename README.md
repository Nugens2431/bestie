# Bestie — Women's Clothing Store

Next.js 16 · React 19 · TypeScript · Tailwind v4 · Prisma 7 (Supabase Postgres) · NextAuth v5 · Razorpay (prepaid only, no COD) · Resend · WhatsApp Cloud API

Storefront: `src/app/(site)` · Admin: `/admin` (`src/app/admin/(dashboard)`)

## Setup
1. `cp .env.example .env` and fill values.
2. `npm install`
3. `npx prisma migrate deploy` — tables are prefixed `bestie_`, so it can share an existing Supabase DB.
4. `npm run db:seed` — creates admin (ADMIN_EMAIL / ADMIN_PASSWORD) + 6 categories. `SEED_SAMPLE=1` adds demo products (delete in admin later).
5. `npm run dev`

## Supabase
- Storage: create a **public** bucket `products` (SUPABASE_BUCKET). Admin uploads go to `products/bestie/…`.
- DATABASE_URL = pooled (6543, `?pgbouncer=true`), DIRECT_URL = direct (5432) for migrations.

## Railway
- Build: `npm run build` · Start: `npm start` (runs `prisma migrate deploy` then `next start`).
- Set all env vars; RAZORPAY_KEY_ID ≠ RAZORPAY_KEY_SECRET.
- Cloudflare DNS: CNAME to Railway, **DNS only** (grey cloud).

## Razorpay
- Webhook: `https://<domain>/api/webhooks/razorpay`, events `payment.captured`, `payment.failed`, secret → RAZORPAY_WEBHOOK_SECRET.

## Business rules (edit once)
`src/lib/constants.ts` is the single source of truth:
- `SHIPPING` — free in Tamil Nadu, ₹60 rest of India, free above ₹2,499. Prepaid only (no COD).
- `POLICY` — dispatch / delivery times, exchange window (3 days), damage reporting (48 h), refund timeline (5–7 working days), jurisdiction, last-updated date.
- `OFFER_TIERS` — Bestie Offer (2 pcs 10%, 3+ 15%).
- `BRAND.address` (set) / `BRAND.hours` (optional — fill to show opening hours).
Cart, checkout, server, product pages, emails and all policy pages read from here, so changing a value updates everything.

## Policy pages (Razorpay website checklist)
/contact · /terms · /shipping-policy · /returns · /refund-policy · /privacy — all linked in the footer and at checkout.

## Refunds
Cancel a paid order in Admin → Orders (stock is restocked), refund from the Razorpay dashboard, then set Payment status to REFUNDED.

## Admin features
Dashboard (sales, to-ship, low stock, top sellers) · Products (images, sizes, colours, stock quick-edit, live/featured toggles) · Categories · Orders (status, tracking, payment, notes, auto restock on cancel, customer email, WhatsApp, print invoice) · Customers · Messages · Subscribers · Settings (ticker + hero text) · CSV exports.
