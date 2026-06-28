-- CreateTable
CREATE TABLE "user_personas" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "appearance" TEXT NOT NULL,
    "personality" TEXT NOT NULL,
    "background" TEXT,
    "speakingStyle" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_personas_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "users" ADD COLUMN "defaultPersonaId" TEXT;

-- AlterTable
ALTER TABLE "conversations" ADD COLUMN "personaId" TEXT;

-- CreateIndex
CREATE INDEX "user_personas_userId_idx" ON "user_personas"("userId");

-- AddForeignKey
ALTER TABLE "user_personas" ADD CONSTRAINT "user_personas_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_defaultPersonaId_fkey" FOREIGN KEY ("defaultPersonaId") REFERENCES "user_personas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_personaId_fkey" FOREIGN KEY ("personaId") REFERENCES "user_personas"("id") ON DELETE SET NULL ON UPDATE CASCADE;
