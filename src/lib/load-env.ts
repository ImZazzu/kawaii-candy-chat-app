import { config } from "dotenv";
import { resolve } from "path";

/**
 * Next.js does not override existing process.env values with .env files.
 * A stale Windows/shell DATABASE_URL (often copied from .env.example) breaks local Prisma.
 */
export function loadLocalEnvOverrides(): void {
  if (process.env.NODE_ENV === "production") return;

  config({ path: resolve(process.cwd(), ".env.local"), override: true });
  if (!process.env.DATABASE_URL) {
    config({ path: resolve(process.cwd(), ".env"), override: true });
  }
}

loadLocalEnvOverrides();
