import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import {
  deleteOwnedPersona,
  duplicatePersona,
  getOwnedPersona,
  updateOwnedPersona,
} from "@kawaii/core/persona/service";
import { handleServiceError, idParamSchema } from "@kawaii/core/validation";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    const persona = await getOwnedPersona(id, userId);
    return NextResponse.json(persona);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    const body = await req.json();
    const persona = await updateOwnedPersona(id, userId, body);
    return NextResponse.json(persona);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    await deleteOwnedPersona(id, userId);
    return NextResponse.json({ success: true });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
