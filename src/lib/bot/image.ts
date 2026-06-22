import { prisma } from "@/lib/db";
import {
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  botObjectKey,
  getExtensionForContentType,
  getStorageProvider,
} from "@/lib/storage";

export async function saveBotImage(botId: string, creatorId: string, file: File) {
  const bot = await prisma.bot.findFirst({ where: { id: botId, creatorId } });
  if (!bot) throw new Error("Not found or not owner");

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Invalid file type. Use JPEG, PNG, or WebP.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 2MB or smaller.");
  }

  const ext = getExtensionForContentType(file.type)!;
  const storage = getStorageProvider();

  for (const existingExt of ALLOWED_IMAGE_EXTENSIONS) {
    await storage.deleteObject(botObjectKey(botId, existingExt));
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const imageUrl = await storage.putObject(botObjectKey(botId, ext), buffer, file.type);

  await prisma.bot.update({ where: { id: botId }, data: { imageUrl } });

  return imageUrl;
}
