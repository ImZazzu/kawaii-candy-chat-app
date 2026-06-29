import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { saveCharacterImage } from "@kawaii/core/characters/image";
import { handleServiceError, idParamSchema } from "@kawaii/core/validation";

export const runtime = "nodejs";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const imageUrl = await saveCharacterImage(id, userId, file);
    return NextResponse.json({ imageUrl });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
