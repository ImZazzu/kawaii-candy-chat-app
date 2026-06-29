import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import * as characterService from "@kawaii/core/characters/service";
import { handleServiceError, idParamSchema } from "@kawaii/core/validation";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    idParamSchema.parse(id);
    const character = await characterService.getCharacter(id);
    if (!character) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(character);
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
    const character = await characterService.updateOwnedCharacter(id, userId, body);
    return NextResponse.json(character);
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
    await characterService.deleteOwnedCharacter(id, userId);
    return NextResponse.json({ success: true });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
