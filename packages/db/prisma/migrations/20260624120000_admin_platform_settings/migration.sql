-- AlterTable
ALTER TABLE "bots" ADD COLUMN "isFeatured" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "bots_isFeatured_createdAt_idx" ON "bots"("isFeatured", "createdAt");

-- CreateTable
CREATE TABLE "platform_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "platform_settings_pkey" PRIMARY KEY ("id")
);

INSERT INTO "platform_settings" ("id", "value", "updatedAt")
VALUES (
  'default',
  '{"signupCreditBonus":20,"tipMin":1,"tipMax":10000,"defaultTemperature":0.9,"defaultMaxTokens":1024,"defaultTopP":1}'::jsonb,
  CURRENT_TIMESTAMP
);
