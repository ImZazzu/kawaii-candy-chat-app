import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { listComments, createComment } from "@kawaii/core/characters/comments/service";
import { handleServiceError, idParamSchema } from "@kawaii/core/validation";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    idParamSchema.parse(id);
    const comments = await listComments(id);
    return NextResponse.json(comments);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    const body = await req.json();
    const comment = await createComment(id, userId, body);
    return NextResponse.json(comment, { status: 201 });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
