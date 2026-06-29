import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { tipCharacter } from "@kawaii/core/credits/tip-service";
import { handleServiceError, idParamSchema } from "@kawaii/core/validation";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    const body = await req.json();
    const result = await tipCharacter(id, userId, body);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
