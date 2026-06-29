import { config } from "dotenv";
import { resolve } from "path";
import { defineConfig, env } from "prisma/config";

config({ path: resolve(process.cwd(), ".env.local"), override: true });
if (!process.env.DATABASE_URL) {
  config({ path: resolve(process.cwd(), ".env"), override: true });
}

export default defineConfig({
  schema: "packages/db/prisma/schema.prisma",
  migrations: {
    path: "packages/db/prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
