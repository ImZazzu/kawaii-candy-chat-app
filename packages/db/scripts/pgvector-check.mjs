import pg from "pg";
import { config } from "dotenv";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
config({ path: resolve(root, ".env.local"), override: true });

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const version = await client.query("SELECT version()");
console.log(version.rows[0].version);

const ext = await client.query("SELECT * FROM pg_available_extensions WHERE name = 'vector'");
console.log("vector available:", ext.rows);

const installed = await client.query("SELECT * FROM pg_extension WHERE extname = 'vector'");
console.log("vector installed:", installed.rows);

try {
  await client.query("CREATE EXTENSION IF NOT EXISTS vector");
  console.log("CREATE EXTENSION vector: OK");
  await client.query(`ALTER TABLE "memory_embeddings" ADD COLUMN IF NOT EXISTS "embedding" vector(1536)`);
  console.log("embedding column: OK");
} catch (e) {
  console.log("FAILED:", e.message);
}

await client.end();
