import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import * as characterService from "@kawaii/core/characters/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function POST(req: Request) {
  try {
    const userId = await requireSession();
    const body = await req.json();
    const character = await characterService.createCharacter(userId, body);
    return NextResponse.json(character, { status: 201 });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
