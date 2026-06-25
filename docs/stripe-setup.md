# Stripe setup

## Environment variables

```env
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

## Webhook endpoint

Production: `https://kawaiicandy.ai/api/billing/webhook`

Required events:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`
- `payment_intent.succeeded` (legacy credit top-ups only)

Local (Stripe CLI):

```bash
stripe listen --forward-to localhost:3000/api/billing/webhook
```

## Customer Portal

1. Open [Stripe Dashboard → Settings → Billing → Customer portal](https://dashboard.stripe.com/settings/billing/portal)
2. Enable **Payment methods** (customers can update cards)
3. Optionally enable invoice history
4. Save — the app’s **Manage billing** button creates portal sessions via `/api/billing/portal`

## Plan catalog

1. Open `/admin/subscriptions`
2. Set **price** and **billing interval** for Pro and Premium
3. Click **Sync to Stripe** on each paid plan
4. Confirm `stripePriceId` is populated before testing checkout

## Credit packs

1. Open `/admin/credit-packs`
2. Create or edit a pack with price and credits
3. Save — Stripe product/price sync runs automatically
4. Confirm `stripePriceId` exists before testing top-up on `/upgrade#credits`

## Payments integration

On-site checkout uses **Checkout Sessions** (`ui_mode: elements`) with the Payment Element via `@stripe/react-stripe-js/checkout`.

**Server (session create):** set `customer`, `return_url`, `line_items`, and `metadata`. Customer email is synced on the Stripe Customer object — do not pass `customer_email` on the session when `customer` is set.

**Client (confirm):** call `checkout.confirm({ redirect: "if_required" })` only. Do not pass `returnUrl` or `email` in `confirm()` when those are already set on the session. Display `checkout.total.total.amount` in the UI and gate the pay button on `checkout.canConfirm`.

`redirect_on_completion` applies only to `ui_mode: embedded_page`, not `elements`.

Credit top-ups call `/api/billing/credits/fulfill` after payment to apply credits immediately; webhooks remain the retry source of truth.

New subscriptions call `/api/billing/subscribe/fulfill` after payment to sync tier immediately; `checkout.session.completed` and `customer.subscription.created` webhooks remain backup.

In the Stripe dashboard (test mode), subscriptions appear under **Subscriptions** and **Invoices**, not only the one-time **Payments** list.

## Admin grants

Admin-assigned memberships do **not** charge Stripe. The “renews on” date in billing is **access until** that date, not an automatic charge.
