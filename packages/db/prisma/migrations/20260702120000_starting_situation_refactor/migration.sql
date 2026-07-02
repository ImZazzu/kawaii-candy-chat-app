-- Rename Character.scenario to starting_situation
ALTER TABLE "characters" RENAME COLUMN "scenario" TO "starting_situation";

-- Conversation context seed tracking
ALTER TABLE "conversations" ADD COLUMN "starting_situation_snapshot" TEXT;
ALTER TABLE "conversations" ADD COLUMN "context_seeded_at" TIMESTAMP(3);
