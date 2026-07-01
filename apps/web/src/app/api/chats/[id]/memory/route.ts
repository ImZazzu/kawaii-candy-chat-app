import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import {
  getConversationMemoryForUser,
  updateConversationMemoryForUser,
} from "@kawaii/core/memory/service";
import { handleServiceError, idParamSchema } from "@kawaii/core/validation";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    const memory = await getConversationMemoryForUser(id, userId);
    return NextResponse.json(memory);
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
    const memory = await updateConversationMemoryForUser(id, userId, body);
    return NextResponse.json(memory);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
