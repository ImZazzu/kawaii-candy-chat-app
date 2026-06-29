import { NextResponse } from "next/server";
import { prisma } from "@kawaii/db";

export async function GET() {
  const checks: Record<string, boolean> = {
    database: false,
    stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = true;
  } catch {
    checks.database = false;
  }

  const ok = checks.database;

  return NextResponse.json(
    { ok, checks, timestamp: new Date().toISOString() },
    { status: ok ? 200 : 503 }
  );
}
