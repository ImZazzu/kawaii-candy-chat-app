-- Rename Bot tables and columns to Character (preserves data)

ALTER TABLE "bots" RENAME TO "characters";
ALTER TABLE "bot_likes" RENAME TO "character_likes";
ALTER TABLE "bot_comments" RENAME TO "character_comments";
ALTER TABLE "bot_tips" RENAME TO "character_tips";

ALTER TABLE "conversations" RENAME COLUMN "botId" TO "characterId";
ALTER TABLE "character_likes" RENAME COLUMN "botId" TO "characterId";
ALTER TABLE "character_comments" RENAME COLUMN "botId" TO "characterId";
ALTER TABLE "character_tips" RENAME COLUMN "botId" TO "characterId";

ALTER INDEX "bots_pkey" RENAME TO "characters_pkey";
ALTER INDEX IF EXISTS "bots_isFeatured_createdAt_idx" RENAME TO "characters_isFeatured_createdAt_idx";
ALTER INDEX "bot_likes_pkey" RENAME TO "character_likes_pkey";
ALTER INDEX "bot_likes_userId_botId_key" RENAME TO "character_likes_userId_characterId_key";
ALTER INDEX "bot_comments_pkey" RENAME TO "character_comments_pkey";
ALTER INDEX "bot_tips_pkey" RENAME TO "character_tips_pkey";

ALTER TABLE "characters" RENAME CONSTRAINT "bots_creatorId_fkey" TO "characters_creatorId_fkey";
ALTER TABLE "conversations" RENAME CONSTRAINT "conversations_botId_fkey" TO "conversations_characterId_fkey";
ALTER TABLE "character_likes" RENAME CONSTRAINT "bot_likes_userId_fkey" TO "character_likes_userId_fkey";
ALTER TABLE "character_likes" RENAME CONSTRAINT "bot_likes_botId_fkey" TO "character_likes_characterId_fkey";
ALTER TABLE "character_comments" RENAME CONSTRAINT "bot_comments_botId_fkey" TO "character_comments_characterId_fkey";
ALTER TABLE "character_comments" RENAME CONSTRAINT "bot_comments_userId_fkey" TO "character_comments_userId_fkey";
ALTER TABLE "character_tips" RENAME CONSTRAINT "bot_tips_botId_fkey" TO "character_tips_characterId_fkey";
ALTER TABLE "character_tips" RENAME CONSTRAINT "bot_tips_fromUserId_fkey" TO "character_tips_fromUserId_fkey";
ALTER TABLE "character_tips" RENAME CONSTRAINT "bot_tips_toUserId_fkey" TO "character_tips_toUserId_fkey";
