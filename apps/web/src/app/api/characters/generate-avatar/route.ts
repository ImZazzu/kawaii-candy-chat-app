import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { generateCharacterAvatar } from "@kawaii/core/characters/avatar-generation";
import { handleServiceError, parseRequestBody } from "@kawaii/core/validation";
import { prisma } from "@kawaii/db";

const generateAvatarSchema = z.object({
  modelId: z.string().min(1),
  prompt: z.string().max(2000).optional(),
  imageGenPrompt: z.string().max(2000).optional(),
  name: z.string().max(200).optional(),
  description: z.string().max(2000).optional(),
  systemPrompt: z.string().max(8000).optional(),
  rules: z.string().max(4000).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = parseRequestBody(generateAvatarSchema, await req.json());
    const user = await prisma.user.findUniqueOrThrow({ where: { id: session.user.id } });

    const result = await generateCharacterAvatar({
      userId: session.user.id,
      userTier: user.subscriptionTier,
      modelOpenRouterId: body.modelId,
      prompt: body.prompt,
      imageGenPrompt: body.imageGenPrompt,
      characterName: body.name,
      description: body.description,
      systemPrompt: body.systemPrompt,
      rules: body.rules,
    });

    return NextResponse.json({
      imageBase64: result.buffer.toString("base64"),
      contentType: result.contentType,
      creditsCharged: result.creditsCharged,
      balance: result.balance,
      modelUsed: result.modelUsed,
    });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
