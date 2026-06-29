-- Rename maxContextMessages to maxContextTokens with conversion (× 150)
ALTER TABLE "subscription_plans" RENAME COLUMN "maxContextMessages" TO "maxContextTokens";
UPDATE "subscription_plans" SET "maxContextTokens" = "maxContextTokens" * 150;

-- Per-plan daily message cap (0 = unlimited)
ALTER TABLE "subscription_plans" ADD COLUMN "maxMessagesPerDay" INTEGER NOT NULL DEFAULT 0;
UPDATE "subscription_plans" SET "maxMessagesPerDay" = 50 WHERE "slug" = 'free';

-- Admin-editable feature bullets for upgrade cards
ALTER TABLE "subscription_plans" ADD COLUMN "featureBullets" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Index for daily message count queries
CREATE INDEX "messages_role_createdAt_idx" ON "messages"("role", "createdAt");
