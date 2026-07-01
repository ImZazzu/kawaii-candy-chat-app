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
  if (buffer.byteLength > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 2MB or smaller.");
  }

  const ext = getExtensionForContentType(contentType);
  if (!ext) throw new Error("Invalid file type. Use JPEG, PNG, or WebP.");

  const storage = getStorageProvider();

  for (const existingExt of ALLOWED_IMAGE_EXTENSIONS) {
    for (const key of mediaKeysForDelete(characterId, existingExt)) {
      await storage.deleteObject(key);
    }
  }

  const imageUrl = await storage.putObject(characterObjectKey(characterId, ext), buffer, contentType);
  const versionedImageUrl = `${imageUrl}?v=${Date.now()}`;
  await prisma.character.update({ where: { id: characterId }, data: { imageUrl: versionedImageUrl } });
  return versionedImageUrl;
}

export async function saveCharacterImage(characterId: string, creatorId: string, file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  return persistCharacterImageBuffer(characterId, creatorId, buffer, file.type);
}

export async function saveCharacterImageFromBuffer(
  characterId: string,
  creatorId: string,
  buffer: Buffer,
  contentType: string
) {
  return persistCharacterImageBuffer(characterId, creatorId, buffer, contentType);
}
