# Stripe billing QA checklist (test mode)

Use [Stripe test cards](https://docs.stripe.com/testing): `4242 4242 4242 4242` (success), `4000 0000 0000 0341` (attach succeeds, charge fails).

## Prerequisites

- [ ] `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` set (test mode)
- [ ] Webhook endpoint: `https://<host>/api/billing/webhook` listening for:
  - `customer.subscription.created`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
  - `invoice.paid`
  - `invoice.payment_failed`
  - `checkout.session.completed`
  - `checkout.session.async_payment_succeeded`
  - `payment_intent.succeeded` (legacy in-flight payments)
- [ ] Credit packs synced in `/admin/credit-packs` with Stripe price IDs
- [ ] Pro and Premium plans have `priceCents` + interval in admin; Stripe sync shows linked price IDs

## Flows

| # | Flow | Steps | Expected |
|---|------|-------|----------|
| 1 | New subscribe | Free user → `/upgrade` → Pro → pay | Tier = pro immediately via `/api/billing/subscribe/fulfill`; credits granted on `invoice.paid`; webhook is backup |
| 2 | Upgrade | Pro → Premium (active sub) | Prorated charge, immediate tier = premium |
| 3 | Scheduled downgrade | Premium → Pro | `pendingPlanSlug` set, premium access until period end |
| 4 | Cancel | Billing → Cancel subscription | `cancelAtPeriodEnd`, ends on date, free after period |
| 5 | Resume cancel | Keep subscription before end | `cancelAtPeriodEnd` cleared |
| 6 | Undo scheduled downgrade | Keep current plan | Pending cleared, schedule released |
| 7 | Failed renewal | Use declining card / Stripe test failure | Immediate free tier, `paymentFailedAt` set, banner shown |
| 8 | Resubscribe | Update payment method → `/upgrade` | New subscription, tier restored |
| 9 | Credit top-up | Buy pack on `/upgrade#credits` | Credits increase immediately via `/api/billing/credits/fulfill` and `checkout.session.completed` webhook |
| 10 | Webhook idempotency | Replay same event in Stripe | No double credit grant (`ProcessedStripeEvent`) |

## Automated coverage

Run `npm test` — billing unit tests cover plan change, payment failure downgrade, and webhook handlers (mocked).
