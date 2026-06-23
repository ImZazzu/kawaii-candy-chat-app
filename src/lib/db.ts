import { loadLocalEnvOverrides } from "@/lib/load-env";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// Bump when Prisma schema changes so dev hot-reload picks up new models/relations.
const PRISMA_CLIENT_REVISION = 12;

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

function userModelHasProfileFields(client: PrismaClient): boolean {
  const runtime = (
    client as unknown as {
      _runtimeDataModel?: {
        models: Record<string, { fields?: Array<{ name: string }> }>;
      };
    }
  )._runtimeDataModel;
  const userFields = runtime?.models?.User?.fields;
  if (!userFields) return false;
  const fieldNames = new Set(userFields.map((field) => field.name));
  return fieldNames.has("handle") && fieldNames.has("age") && fieldNames.has("emailVerified");
}

function isPrismaClientValid(client: unknown): client is PrismaClient {
  if (!client || typeof client !== "object") return false;
  const c = client as PrismaClient;
  return (
    typeof c.aiModel?.findMany === "function" &&
    typeof c.subscriptionPlan?.upsert === "function" &&
    typeof c.billingSubscription?.upsert === "function" &&
    typeof c.processedStripeEvent?.create === "function" &&
    typeof c.botComment?.findMany === "function" &&
    typeof c.botTip?.create === "function" &&
    typeof c.platformPromptConfig?.findUnique === "function" &&
    typeof c.authToken?.create === "function" &&
    userModelHasProfileFields(c)
  );
}

function getPrismaClient(): PrismaClient {
  const cached = globalForPrisma.prisma;
  if (
    globalForPrisma.prismaRevision === PRISMA_CLIENT_REVISION &&
    isPrismaClientValid(cached)
  ) {
    return cached;
  }

  // Drop stale global client when schema/revision changed or validation failed.
  globalForPrisma.prisma = undefined;
  globalForPrisma.prismaRevision = undefined;

  const client = createPrismaClient();

  if (!isPrismaClientValid(client)) {
    throw new Error(
      "Prisma client is out of date. Run `npx prisma generate` and restart the dev server."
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
