-- AlterTable
ALTER TABLE "billing_subscriptions" ADD COLUMN "source" TEXT NOT NULL DEFAULT 'stripe';
