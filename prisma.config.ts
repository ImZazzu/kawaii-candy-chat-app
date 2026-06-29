import { config } from "dotenv";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "prisma/config";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)));

config({ path: resolve(rootDir, ".env.local"), override: true });
if (!process.env.DATABASE_URL) {
  config({ path: resolve(rootDir, ".env"), override: true });
}

/** Prisma Migrate requires a URL in config; generate does not connect but still validates config. */
const databaseUrl =
  process.env.DATABASE_URL ??
  "postgresql://placeholder:placeholder@127.0.0.1:5432/placeholder?schema=public";

export default defineConfig({
  schema: "packages/db/prisma/schema.prisma",
  migrations: {
    path: "packages/db/prisma/migrations",
  },
  datasource: {
    url: databaseUrl,
  },
});
