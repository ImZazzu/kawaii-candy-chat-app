# Architecture

Kawaii Candy is a **pnpm monorepo** with a shared domain layer consumed by the web app today and by Discord/mobile clients in the future.

## Packages

| Package | Path | Role |
|---------|------|------|
| `web` | `apps/web` | Next.js UI, API route handlers (thin), NextAuth |
| `@kawaii/core` | `packages/core` | Business logic: characters, chat, billing, credits, admin |
| `@kawaii/db` | `packages/db` | Prisma schema, migrations, singleton client |
| `@kawaii/config` | `packages/config` | Shared TypeScript base config |

Placeholder apps (`apps/discord`, `apps/mobile`) depend on `@kawaii/core` and `@kawaii/db` but contain no runtime yet.

## Layer boundaries

```
Browser / Discord / Mobile
        ↓
   Transport (Next.js routes, future gateway)
        ↓
   @kawaii/core services  ← authoritative business rules
        ↓
   @kawaii/db (Prisma)
        ↓
   PostgreSQL
```

- **API routes** parse input, call `requireSession` / `requireAdmin`, invoke `@kawaii/core`, return JSON. No business logic in routes.
- **Chat streaming** in `packages/core/src/chat/` is transport-agnostic (`delta`, `done`, `error` events) so non-SSE clients can reuse the same service.
- **Web-only** code stays in `apps/web/src/lib/`: `auth.ts`, `auth.config.ts`, `seo.ts`, `utils.ts`.

## Character domain

Prisma models use **Character** (`characters` table). Legacy `/bots/*` URLs redirect to `/discover/*` via middleware for bookmarks.

Public API paths are under `/api/characters/*` (see `packages/core/src/navigation/api-paths.ts`).

## Future clients

- **Discord**: slash commands and gateway events call the same `@kawaii/core` services; user linking TBD.
- **Mobile**: Expo app will use bearer-token API auth (documented here; not implemented). Web keeps NextAuth session cookies.

## Commands

From repo root:

```bash
pnpm install
pnpm db:migrate
pnpm dev          # apps/web
pnpm typecheck
pnpm test
pnpm build
```
