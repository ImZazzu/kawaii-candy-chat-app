import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import {
  rebuildConversationMemory,
  resetAutoConversationMemory,
  migrateCustomMemoryToStructured,
  reseedContextConversationMemory,
} from "@kawaii/core/memory/service";
import { handleServiceError, idParamSchema } from "@kawaii/core/validation";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    const body = (await req.json().catch(() => ({}))) as { action?: string };
    const action = body.action ?? "rebuild";

    let memory;
    if (action === "reset") {
      memory = await resetAutoConversationMemory(id, userId);
    } else if (action === "migrate_custom") {
      memory = await migrateCustomMemoryToStructured(id, userId);
    } else if (action === "reseed_context") {
      memory = await reseedContextConversationMemory(id, userId);
    } else {
      memory = await rebuildConversationMemory(id, userId);
    }

    return NextResponse.json(memory);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
