-- AlterTable
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "maxContextMessages" INTEGER NOT NULL DEFAULT 40;

-- Seed tier defaults for built-in plans
UPDATE "subscription_plans" SET "maxContextMessages" = 20 WHERE "slug" = 'free';
UPDATE "subscription_plans" SET "maxContextMessages" = 80 WHERE "slug" = 'pro';
UPDATE "subscription_plans" SET "maxContextMessages" = 200 WHERE "slug" = 'premium';
