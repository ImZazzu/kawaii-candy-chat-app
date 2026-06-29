-- AlterTable
ALTER TABLE "users" ADD COLUMN "handle" TEXT;
ALTER TABLE "users" ADD COLUMN "age" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "users_handle_key" ON "users"("handle");
