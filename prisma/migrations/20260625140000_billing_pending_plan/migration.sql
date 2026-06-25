-- AlterTable
ALTER TABLE "billing_subscriptions" ADD COLUMN "pendingPlanSlug" TEXT;
ALTER TABLE "billing_subscriptions" ADD COLUMN "stripeScheduleId" TEXT;
