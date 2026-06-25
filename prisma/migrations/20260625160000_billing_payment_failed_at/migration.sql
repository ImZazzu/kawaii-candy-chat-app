-- AlterTable
ALTER TABLE "billing_subscriptions" ADD COLUMN "paymentFailedAt" TIMESTAMP(3);

-- Seed default paid plan pricing where not yet configured
UPDATE "subscription_plans"
SET "priceCents" = 999, "billingInterval" = 'month'
WHERE "slug" = 'pro' AND ("priceCents" IS NULL OR "priceCents" = 0);

UPDATE "subscription_plans"
SET "priceCents" = 1999, "billingInterval" = 'month'
WHERE "slug" = 'premium' AND ("priceCents" IS NULL OR "priceCents" = 0);
