import { prisma } from "@kawaii/db";
import {
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  characterObjectKey,
  getExtensionForContentType,
  mediaKeysForDelete,
} from "../storage/config";
import { getStorageProvider } from "../storage/server";

function resolveImageContentType(file: File): string {
  if (file.type && ALLOWED_IMAGE_TYPES.has(file.type)) {
    return file.type;
  }

  const ext = file.name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    default:
      return file.type;
  }
}

async function persistCharacterImageBuffer(
  characterId: string,
  creatorId: string,
  buffer: Buffer,
  contentType: string
) {
  const character = await prisma.character.findFirst({ where: { id: characterId, creatorId } });
  if (!character) throw new Error("Not found or not owner");

  if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
    throw new Error("Invalid file type. Use JPEG, PNG, or WebP.");
  }
  if (buffer.byteLength === 0) {
    throw new Error("Image file is empty.");
  }
  if (buffer.byteLength > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 2MB or smaller.");
  }

  const ext = getExtensionForContentType(contentType);
  if (!ext) throw new Error("Invalid file type. Use JPEG, PNG, or WebP.");

  const storage = getStorageProvider();

  const imageUrl = await storage.putObject(characterObjectKey(characterId, ext), buffer, contentType);

  for (const existingExt of ALLOWED_IMAGE_EXTENSIONS) {
    if (existingExt === ext) continue;
    for (const key of mediaKeysForDelete(characterId, existingExt)) {
      await storage.deleteObject(key);
    }
  }

  const versionedImageUrl = `${imageUrl}?v=${Date.now()}`;
  await prisma.character.update({ where: { id: characterId }, data: { imageUrl: versionedImageUrl } });
  return versionedImageUrl;
}

export async function saveCharacterImage(characterId: string, creatorId: string, file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  return persistCharacterImageBuffer(characterId, creatorId, buffer, resolveImageContentType(file));
}

export async function saveCharacterImageFromBuffer(
  characterId: string,
  creatorId: string,
  buffer: Buffer,
  contentType: string
) {
  return persistCharacterImageBuffer(characterId, creatorId, buffer, contentType);
}
