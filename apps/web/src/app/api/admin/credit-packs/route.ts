import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import * as creditPackService from "@kawaii/core/admin/credit-packs/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function GET() {
  try {
    await requireAdmin();
    const packs = await creditPackService.listCreditPacks();
    return NextResponse.json(packs);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const pack = await creditPackService.createCreditPack(body);
    return NextResponse.json(pack, { status: 201 });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
