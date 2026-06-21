import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import * as botService from "@/lib/bot/service";
import { handleServiceError } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const userId = await requireSession();
    const body = await req.json();
    const bot = await botService.createBot(userId, body);
    return NextResponse.json(bot, { status: 201 });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
