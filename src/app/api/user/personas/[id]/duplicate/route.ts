import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { duplicatePersona } from "@/lib/persona/service";
import { handleServiceError, idParamSchema } from "@/lib/validation";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    const persona = await duplicatePersona(id, userId);
    return NextResponse.json(persona, { status: 201 });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
