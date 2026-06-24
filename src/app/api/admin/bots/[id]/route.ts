import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateAdminBot, deleteAdminBot } from "@/lib/admin/bots/repository";
import { handleServiceError } from "@/lib/validation";
import { z } from "zod";

const patchSchema = z.object({
  visibility: z.enum(["public", "private", "unlisted"]).optional(),
  isFeatured: z.boolean().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const data = patchSchema.parse(await req.json());
    const bot = await updateAdminBot(id, data);
    return NextResponse.json(bot);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await deleteAdminBot(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
