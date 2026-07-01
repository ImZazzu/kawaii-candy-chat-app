-- Character advanced fields
ALTER TABLE "characters" ADD COLUMN IF NOT EXISTS "scenario" TEXT;
ALTER TABLE "characters" ADD COLUMN IF NOT EXISTS "worldInformation" TEXT;
ALTER TABLE "characters" ADD COLUMN IF NOT EXISTS "characterRelationships" TEXT;
ALTER TABLE "characters" ADD COLUMN IF NOT EXISTS "memorySettings" JSONB;
ALTER TABLE "characters" ADD COLUMN IF NOT EXISTS "authorsNotes" TEXT;
ALTER TABLE "characters" ADD COLUMN IF NOT EXISTS "jailbreakResistance" TEXT;
ALTER TABLE "characters" ADD COLUMN IF NOT EXISTS "imageGenPrompt" TEXT;
ALTER TABLE "characters" ADD COLUMN IF NOT EXISTS "customVariables" JSONB;

-- Conversation memory state
CREATE TABLE IF NOT EXISTS "conversation_memory_states" (
    "conversationId" TEXT NOT NULL,
    "rollingSummary" TEXT,
    "worldState" JSONB,
    "summaryUpToMsgId" TEXT,
    "lastExtractedAt" TIMESTAMP(3),
    "version" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "conversation_memory_states_pkey" PRIMARY KEY ("conversationId")
);

CREATE TABLE IF NOT EXISTS "conversation_pinned_memories" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'auto',
    "confidence" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "messageId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "conversation_pinned_memories_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "conversation_timeline_events" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "messageId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversation_timeline_events_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "conversation_character_memories" (
    "conversationId" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "relationship" TEXT,
    "emotionalState" TEXT,
    "speechNotes" TEXT,
    "experiences" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "conversation_character_memories_pkey" PRIMARY KEY ("conversationId","characterId")
);

CREATE UNIQUE INDEX IF NOT EXISTS "conversation_character_memories_conversationId_key"
    ON "conversation_character_memories"("conversationId");

CREATE TABLE IF NOT EXISTS "character_lore_entries" (
    "id" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'other',
    "content" TEXT NOT NULL,
    "keywords" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "priority" TEXT NOT NULL DEFAULT 'medium',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "source" TEXT NOT NULL DEFAULT 'manual',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "character_lore_entries_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "memory_embeddings" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "characterId" TEXT,
    "sourceType" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "memory_embeddings_pkey" PRIMARY KEY ("id")
);

-- pgvector extension and embedding column (optional — app falls back to keyword search if unavailable)
DO $migration$
BEGIN
  CREATE EXTENSION IF NOT EXISTS vector;
  ALTER TABLE "memory_embeddings" ADD COLUMN IF NOT EXISTS "embedding" vector(1536);
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Skipping pgvector setup: %', SQLERRM;
END $migration$;

CREATE INDEX IF NOT EXISTS "conversation_pinned_memories_conversationId_isActive_idx"
    ON "conversation_pinned_memories"("conversationId", "isActive");

CREATE INDEX IF NOT EXISTS "conversation_timeline_events_conversationId_occurredAt_idx"
    ON "conversation_timeline_events"("conversationId", "occurredAt");

CREATE INDEX IF NOT EXISTS "character_lore_entries_characterId_idx"
    ON "character_lore_entries"("characterId");

CREATE INDEX IF NOT EXISTS "memory_embeddings_conversationId_idx"
    ON "memory_embeddings"("conversationId");

CREATE INDEX IF NOT EXISTS "memory_embeddings_conversationId_sourceType_sourceId_idx"
    ON "memory_embeddings"("conversationId", "sourceType", "sourceId");

DO $migration$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'conversation_memory_states_conversationId_fkey'
  ) THEN
    ALTER TABLE "conversation_memory_states" ADD CONSTRAINT "conversation_memory_states_conversationId_fkey"
      FOREIGN KEY ("conversationId") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'conversation_pinned_memories_conversationId_fkey'
  ) THEN
    ALTER TABLE "conversation_pinned_memories" ADD CONSTRAINT "conversation_pinned_memories_conversationId_fkey"
      FOREIGN KEY ("conversationId") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'conversation_timeline_events_conversationId_fkey'
  ) THEN
    ALTER TABLE "conversation_timeline_events" ADD CONSTRAINT "conversation_timeline_events_conversationId_fkey"
      FOREIGN KEY ("conversationId") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'conversation_character_memories_conversationId_fkey'
  ) THEN
    ALTER TABLE "conversation_character_memories" ADD CONSTRAINT "conversation_character_memories_conversationId_fkey"
      FOREIGN KEY ("conversationId") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'conversation_character_memories_characterId_fkey'
  ) THEN
    ALTER TABLE "conversation_character_memories" ADD CONSTRAINT "conversation_character_memories_characterId_fkey"
      FOREIGN KEY ("characterId") REFERENCES "characters"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'character_lore_entries_characterId_fkey'
  ) THEN
    ALTER TABLE "character_lore_entries" ADD CONSTRAINT "character_lore_entries_characterId_fkey"
      FOREIGN KEY ("characterId") REFERENCES "characters"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'memory_embeddings_conversationId_fkey'
  ) THEN
    ALTER TABLE "memory_embeddings" ADD CONSTRAINT "memory_embeddings_conversationId_fkey"
      FOREIGN KEY ("conversationId") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $migration$;
