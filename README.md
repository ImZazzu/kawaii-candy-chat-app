# Kawaii Candy

AI character chat and creator platform — build characters, chat with streaming AI, earn credit tips, and subscribe via Stripe.

## Stack

- **pnpm monorepo** — `apps/web`, `packages/core`, `packages/db`
- **Next.js 16** (App Router) + React 19 + TypeScript
- **PostgreSQL** + Prisma 7
- **NextAuth** (credentials)
- **Stripe** (subscriptions, portal, webhooks)
- **OpenRouter** (AI models)
- **Resend** (email)
- Deployed on **Railway** (`railway.toml`)

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for package boundaries.

## Local development

```bash
cp .env.example .env.local
# Fill in DATABASE_URL, NEXTAUTH_SECRET, Stripe test keys, etc.

pnpm install
pnpm db:migrate
pnpm dev
```

Use **one** dev server at `http://localhost:3000`. After Prisma schema changes:

```bash
pnpm db:generate
pnpm dev:clean   # clears .next and restarts dev
```

## Scripts

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Start web dev server |
| `pnpm dev:clean` | Remove `.next` and start dev |
| `pnpm build` | Generate Prisma client + production build |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:generate` | Regenerate Prisma client |
| `pnpm test` | Vitest unit tests |
| `pnpm typecheck` | TypeScript check (web + core) |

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

- `apps/web/` — Next.js app (routes, components, NextAuth)
- `packages/core/` — domain services (`@kawaii/core`)
- `packages/db/` — Prisma schema and client (`@kawaii/db`)
- `tests/` — Vitest unit tests (alias to `@kawaii/core`)
- `apps/discord/`, `apps/mobile/` — placeholders for future clients

## Billing behavior

- Renewals are automatic via Stripe
- Failed renewal payments → immediate downgrade to free (`paymentFailedAt` flag + banner)
- Plan changes: upgrade immediately (proration), downgrade at period end
- Admin grants are local expiry only (no Stripe charge)
