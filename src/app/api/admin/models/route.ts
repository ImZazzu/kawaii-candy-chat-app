import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import * as modelService from "@/lib/admin/models/service";
import { handleServiceError } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdmin();
    const models = await modelService.listAllModels();
    return NextResponse.json(models);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const model = await modelService.createModel(body);
    return NextResponse.json(model, { status: 201 });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
