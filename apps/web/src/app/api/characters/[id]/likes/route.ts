import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { toggleLike } from "@kawaii/core/characters/likes/service";
import { handleServiceError, idParamSchema } from "@kawaii/core/validation";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    const result = await toggleLike(id, userId);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
