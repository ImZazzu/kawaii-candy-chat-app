ALTER TABLE "ai_models" ADD COLUMN IF NOT EXISTS "context_window_tokens" INTEGER;

ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "memory_budget_tokens" INTEGER NOT NULL DEFAULT 8000;
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "recent_message_token_budget" INTEGER NOT NULL DEFAULT 3000;
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "summary_token_budget" INTEGER NOT NULL DEFAULT 1000;
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "lorebook_token_budget" INTEGER NOT NULL DEFAULT 750;
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "retrieved_memory_token_budget" INTEGER NOT NULL DEFAULT 750;
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "pinned_memory_token_budget" INTEGER NOT NULL DEFAULT 500;
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "current_context_token_budget" INTEGER NOT NULL DEFAULT 750;
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "max_lorebook_entries_injected" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "max_retrieved_memories" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "max_pinned_memories_stored" INTEGER NOT NULL DEFAULT 25;
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "max_pinned_memories_injected" INTEGER NOT NULL DEFAULT 5;
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "auto_memory_extraction_level" TEXT NOT NULL DEFAULT 'basic';
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "memory_depth_name" TEXT;
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "memory_depth_description" TEXT;

UPDATE "subscription_plans"
SET "memory_budget_tokens" = "maxContextTokens"
WHERE "maxContextTokens" IS NOT NULL;

UPDATE "subscription_plans" SET
  "memory_budget_tokens" = 8000,
  "maxContextTokens" = 8000,
  "recent_message_token_budget" = 3000,
  "summary_token_budget" = 1000,
  "lorebook_token_budget" = 750,
  "retrieved_memory_token_budget" = 750,
  "pinned_memory_token_budget" = 500,
  "current_context_token_budget" = 750,
  "max_lorebook_entries_injected" = 1,
  "max_retrieved_memories" = 1,
  "max_pinned_memories_stored" = 25,
  "max_pinned_memories_injected" = 5,
  "auto_memory_extraction_level" = 'basic',
  "memory_depth_name" = 'Short Memory',
  "memory_depth_description" = 'Good for casual chats and shorter roleplays.'
WHERE "slug" = 'free';

UPDATE "subscription_plans" SET
  "memory_budget_tokens" = 12000,
  "maxContextTokens" = 12000,
  "recent_message_token_budget" = 5000,
  "summary_token_budget" = 1500,
  "lorebook_token_budget" = 1000,
  "retrieved_memory_token_budget" = 1000,
  "pinned_memory_token_budget" = 750,
  "current_context_token_budget" = 1000,
  "max_lorebook_entries_injected" = 3,
  "max_retrieved_memories" = 3,
  "max_pinned_memories_stored" = 50,
  "max_pinned_memories_injected" = 10,
  "auto_memory_extraction_level" = 'standard',
  "memory_depth_name" = 'Standard Memory',
  "memory_depth_description" = 'Better continuity for longer chats and character relationships.'
WHERE "slug" = 'pro';

UPDATE "subscription_plans" SET
  "memory_budget_tokens" = 32000,
  "maxContextTokens" = 32000,
  "recent_message_token_budget" = 12000,
  "summary_token_budget" = 3000,
  "lorebook_token_budget" = 3000,
  "retrieved_memory_token_budget" = 4000,
  "pinned_memory_token_budget" = 2000,
  "current_context_token_budget" = 1500,
  "max_lorebook_entries_injected" = 5,
  "max_retrieved_memories" = 8,
  "max_pinned_memories_stored" = 100,
  "max_pinned_memories_injected" = 15,
  "auto_memory_extraction_level" = 'advanced',
  "memory_depth_name" = 'Long Memory',
  "memory_depth_description" = 'Remembers more story events, lore, and relationship context.'
WHERE "slug" = 'premium';
