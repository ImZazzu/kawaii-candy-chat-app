import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listCreditTransactions } from "@/lib/admin/credits/repository";
import { handleServiceError } from "@/lib/validation";

export async function GET(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const result = await listCreditTransactions({
      q: searchParams.get("q") ?? undefined,
      type: searchParams.get("type") ?? undefined,
      page: Number(searchParams.get("page") ?? 1),
      limit: Number(searchParams.get("limit") ?? 25),
    });
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
