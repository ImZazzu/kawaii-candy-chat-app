import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import * as subscriptionService from "@kawaii/core/admin/subscriptions/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();

    if (body.setDefault === true) {
      const plan = await subscriptionService.setDefaultPlan(id);
      return NextResponse.json(plan);
    }

    if (body.resyncStripe === true) {
      const plan = await subscriptionService.resyncPlanToStripe(id);
      return NextResponse.json(plan);
    }

    const plan = await subscriptionService.updatePlan(id, body);
    return NextResponse.json(plan);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await subscriptionService.deletePlan(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
