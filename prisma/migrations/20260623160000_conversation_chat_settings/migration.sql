-- AlterTable
ALTER TABLE "conversations" ADD COLUMN "title" TEXT;
ALTER TABLE "conversations" ADD COLUMN "customMemory" TEXT;
ALTER TABLE "conversations" ADD COLUMN "customPrompt" TEXT;
ALTER TABLE "conversations" ADD COLUMN "temperature" DOUBLE PRECISION;
ALTER TABLE "conversations" ADD COLUMN "maxTokens" INTEGER;
ALTER TABLE "conversations" ADD COLUMN "topP" DOUBLE PRECISION;
