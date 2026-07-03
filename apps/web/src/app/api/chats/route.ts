import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { startConversation } from "@kawaii/core/chat/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function POST(req: Request) {
  try {
    const userId = await requireSession();
    const body = await req.json();
    const conversation = await startConversation(userId, body);
    return NextResponse.json(conversation, { status: 201 });
  } catch (err) {
    const { error, status, code } = handleServiceError(err);
    return NextResponse.json(code ? { error, code } : { error }, { status });
  }
}
