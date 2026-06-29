import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { createPersona, listPersonas } from "@kawaii/core/persona/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function GET() {
  try {
    const userId = await requireSession();
    const result = await listPersonas(userId);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await requireSession();
    const body = await req.json();
    const persona = await createPersona(userId, body);
    return NextResponse.json(persona, { status: 201 });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
