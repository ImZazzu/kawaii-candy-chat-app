# Kawaii Candy

AI character chat and creator platform — build bots, chat with streaming AI, earn credit tips, and subscribe via Stripe.

## Stack

- **Next.js 16** (App Router) + React 19 + TypeScript
- **PostgreSQL** + Prisma 7
- **NextAuth** (credentials)
- **Stripe** (subscriptions, portal, webhooks)
- **OpenRouter** (AI models)
- **Resend** (email)
- Deployed on **Railway** (`railway.toml`)

## Local development

```bash
cp .env.example .env.local
# Fill in DATABASE_URL, NEXTAUTH_SECRET, Stripe test keys, etc.

npm install
npx prisma migrate deploy
npm run dev
```

Use **one** dev server at `http://localhost:3000`. After Prisma schema changes:

```bash
npx prisma generate
npm run dev:clean   # clears .next and restarts dev
```

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start dev server |
| `npm run dev:clean` | Remove `.next` and start dev (fixes stale Prisma/cache issues) |
| `npm run build` | Production build |
| `npm run db:migrate` | Apply migrations (`prisma migrate deploy`) |
| `npm test` | Vitest unit tests |
| `npm run typecheck` | TypeScript check |

## Stripe

See [docs/stripe-setup.md](docs/stripe-setup.md) and the QA checklist [docs/stripe-qa-checklist.md](docs/stripe-qa-checklist.md).

1. Set `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`
2. Forward webhooks locally: `stripe listen --forward-to localhost:3000/api/billing/webhook`
3. Configure Pro/Premium prices in `/admin/subscriptions` and sync to Stripe
4. Enable Customer Portal in Stripe Dashboard

## Health check

`GET /api/health` — returns DB connectivity and Stripe config presence.

## Production environment (Railway)

Set these in your Railway service variables (not `.env.local`):

| Variable | Value |
|----------|--------|
| `NEXTAUTH_URL` | Your public URL, e.g. `https://kawaiicandy.ai` |
| `NEXTAUTH_SECRET` | Same secret you use locally (or a new random value) |
| `RESEND_API_KEY` | Production Resend key |
| `EMAIL_FROM` | Verified sender on your domain, e.g. `Kawaii Candy <noreply@kawaiicandy.ai>` |

Verification and password-reset emails build links from `APP_URL` → `NEXTAUTH_URL` → Railway’s `RAILWAY_PUBLIC_DOMAIN`. If `NEXTAUTH_URL` is still `http://localhost:3000` in production, localhost is ignored and the Railway public domain is used instead.

## Project layout

- `src/app/` — routes and API
- `src/lib/billing/` — Stripe subscriptions, plan changes, webhooks
- `src/lib/chat/` — streaming, token budget, daily caps
- `src/components/` — UI
- `prisma/` — schema and migrations
- `tests/` — Vitest unit tests

## Billing behavior

- Renewals are automatic via Stripe
- Failed renewal payments → immediate downgrade to free (`paymentFailedAt` flag + banner)
- Plan changes: upgrade immediately (proration), downgrade at period end
- Admin grants are local expiry only (no Stripe charge)
