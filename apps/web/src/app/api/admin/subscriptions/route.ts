import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import * as subscriptionService from "@kawaii/core/admin/subscriptions/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function GET() {
  try {
    await requireAdmin();
    const plans = await subscriptionService.listPlansWithCounts();
    return NextResponse.json(plans);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const plan = await subscriptionService.createPlan(body);
    return NextResponse.json(plan, { status: 201 });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
