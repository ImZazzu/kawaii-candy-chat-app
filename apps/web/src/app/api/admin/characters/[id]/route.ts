import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateAdminCharacter, deleteAdminCharacter } from "@kawaii/core/admin/characters/repository";
import { handleServiceError } from "@kawaii/core/validation";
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
    const character = await updateAdminCharacter(id, data);
    return NextResponse.json(character);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await deleteAdminCharacter(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
