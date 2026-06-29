-- CreateEnum
CREATE TYPE "AiModelKind" AS ENUM ('chat', 'image');

-- AlterTable
ALTER TABLE "ai_models" ADD COLUMN     "creditCost" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "modelKind" "AiModelKind" NOT NULL DEFAULT 'chat';

-- AlterTable
ALTER TABLE "subscription_plans" ALTER COLUMN "maxContextTokens" SET DEFAULT 6000;
