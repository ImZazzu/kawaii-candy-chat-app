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

export async function saveCharacterImage(characterId: string, creatorId: string, file: File) {
  const character = await prisma.character.findFirst({ where: { id: characterId, creatorId } });
  if (!character) throw new Error("Not found or not owner");

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Invalid file type. Use JPEG, PNG, or WebP.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 2MB or smaller.");
  }

  const ext = getExtensionForContentType(file.type)!;
  const storage = getStorageProvider();

  for (const existingExt of ALLOWED_IMAGE_EXTENSIONS) {
    for (const key of mediaKeysForDelete(characterId, existingExt)) {
      await storage.deleteObject(key);
    }
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const imageUrl = await storage.putObject(characterObjectKey(characterId, ext), buffer, file.type);

  await prisma.character.update({ where: { id: characterId }, data: { imageUrl } });

  return imageUrl;
}
