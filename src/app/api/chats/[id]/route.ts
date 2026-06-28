import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { deleteConversation, updateConversationSettings } from "@/lib/chat/service";
import { handleServiceError, idParamSchema } from "@/lib/validation";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    const body = await req.json();
    const settings = await updateConversationSettings(id, userId, body);
    return NextResponse.json(settings);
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
    const result = await deleteConversation(id, userId);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
