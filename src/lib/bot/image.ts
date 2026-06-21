import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "bots");

function getPublicPath(botId: string, ext: string) {
  return `/uploads/bots/${botId}.${ext}`;
}

async function removeExistingFiles(botId: string) {
  for (const ext of ALLOWED_TYPES.values()) {
    const filePath = path.join(UPLOAD_DIR, `${botId}.${ext}`);
    try {
      await unlink(filePath);
    } catch {
      // ignore missing files
    }
  }
}

export async function saveBotImage(botId: string, creatorId: string, file: File) {
  const bot = await prisma.bot.findFirst({ where: { id: botId, creatorId } });
  if (!bot) throw new Error("Not found or not owner");

  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Invalid file type. Use JPEG, PNG, or WebP.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Image must be 2MB or smaller.");
  }

  const ext = ALLOWED_TYPES.get(file.type)!;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await removeExistingFiles(botId);

  const buffer = Buffer.from(await file.arrayBuffer());
  const diskPath = path.join(UPLOAD_DIR, `${botId}.${ext}`);
  await writeFile(diskPath, buffer);

  const imageUrl = getPublicPath(botId, ext);
  await prisma.bot.update({ where: { id: botId }, data: { imageUrl } });

  return imageUrl;
}
