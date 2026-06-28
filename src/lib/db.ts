import { loadLocalEnvOverrides } from "@/lib/load-env";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// Bump when Prisma schema changes so dev hot-reload picks up new models/relations.
const PRISMA_CLIENT_REVISION = 33;

/** Delegates that must exist after `prisma generate`; used to bust stale dev caches. */
const REQUIRED_PRISMA_DELEGATES = ["userPersona"] as const;

function clientHasRequiredDelegates(client: PrismaClient): boolean {
  return REQUIRED_PRISMA_DELEGATES.every((delegate) => delegate in client);
}

const globalForPrisma = global as unknown as {
  prisma?: PrismaClient;
  prismaRevision?: number;
  pool?: Pool;
  poolConnectionString?: string;
};

function getPool(): Pool {
  loadLocalEnvOverrides();

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  if (
    globalForPrisma.pool &&
    globalForPrisma.poolConnectionString !== connectionString
  ) {
    void globalForPrisma.pool.end();
    globalForPrisma.pool = undefined;
    globalForPrisma.prisma = undefined;
    globalForPrisma.prismaRevision = undefined;
  }

  if (!globalForPrisma.pool) {
    globalForPrisma.pool = new Pool({ connectionString });
    globalForPrisma.poolConnectionString = connectionString;
  }
  return globalForPrisma.pool;
}

function createPrismaClient() {
  const adapter = new PrismaPg(getPool());
  return new PrismaClient({ adapter });
}

function getPrismaClient(): PrismaClient {
  const cached = globalForPrisma.prisma;
  if (
    globalForPrisma.prismaRevision === PRISMA_CLIENT_REVISION &&
    cached &&
    clientHasRequiredDelegates(cached)
  ) {
    return cached;
  }

  globalForPrisma.prisma = undefined;
  globalForPrisma.prismaRevision = undefined;

  const client = createPrismaClient();
  if (!clientHasRequiredDelegates(client)) {
    throw new Error(
      "Prisma client is outdated (missing UserPersona). Run `npx prisma generate`, remove `.next`, and restart the dev server."
    );
  }
  globalForPrisma.prisma = client;
  globalForPrisma.prismaRevision = PRISMA_CLIENT_REVISION;
  return client;
}

// Proxy ensures stale module-level references always resolve the current client in dev.
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
