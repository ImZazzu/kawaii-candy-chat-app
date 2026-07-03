-- Persona avatars + character NSFW flag
ALTER TABLE "user_personas" ADD COLUMN "image_url" TEXT;

ALTER TABLE "characters" ADD COLUMN "is_nsfw" BOOLEAN NOT NULL DEFAULT false;
