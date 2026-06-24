import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { deletePaymentMethod } from "@/lib/billing/service";
import { handleServiceError } from "@/lib/validation";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    await deletePaymentMethod(userId, id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
