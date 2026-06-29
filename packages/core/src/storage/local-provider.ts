import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";
import {
  ALLOWED_IMAGE_EXTENSIONS,
  characterPublicUrl,
  getContentTypeForExtension,
} from "./config";
import type { StorageObject, StorageProvider } from "./types";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "characters");

function diskPathForKey(key: string): string | null {
  const match = key.match(/^characters\/([a-zA-Z0-9_-]+)\.([a-z]+)$/);
  if (!match) return null;
  const ext = match[2];
  if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) return null;
  return path.join(UPLOAD_DIR, `${match[1]}.${ext}`);
}

export class LocalStorageProvider implements StorageProvider {
  async putObject(key: string, body: Buffer, contentType: string): Promise<string> {
    const filePath = diskPathForKey(key);
    if (!filePath) throw new Error("Invalid storage key");

    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(filePath, body);

    const ext = path.extname(filePath).slice(1);
    const characterId = path.basename(filePath, path.extname(filePath));
    void contentType;
    return characterPublicUrl(characterId, ext);
  }

  async deleteObject(key: string): Promise<void> {
    const filePath = diskPathForKey(key);
    if (!filePath) return;
    try {
      await unlink(filePath);
    } catch {
      // ignore missing files
    }
  }

  async getObject(key: string): Promise<StorageObject | null> {
    const filePath = diskPathForKey(key);
    if (!filePath) return null;

    try {
      const body = await readFile(filePath);
      const ext = path.extname(filePath).slice(1);
      return {
        body,
        contentType: getContentTypeForExtension(ext),
      };
    } catch {
      return null;
    }
  }
}
