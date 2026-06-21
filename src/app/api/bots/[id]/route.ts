import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import * as botService from "@/lib/bot/service";
import { handleServiceError, idParamSchema } from "@/lib/validation";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    idParamSchema.parse(id);
    const bot = await botService.getBot(id);
    if (!bot) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(bot);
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
    const bot = await botService.updateOwnedBot(id, userId, body);
    return NextResponse.json(bot);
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
    await botService.deleteOwnedBot(id, userId);
    return NextResponse.json({ success: true });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
