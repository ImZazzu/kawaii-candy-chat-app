-- AlterTable
ALTER TABLE "users" ADD COLUMN "nsfwEnabled" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "platform_prompt_config" ADD COLUMN "sfwGuardrailPrompt" TEXT;
