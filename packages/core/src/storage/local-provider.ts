import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";
import {
  ALLOWED_IMAGE_EXTENSIONS,
  CHARACTER_MEDIA_PREFIX,
  LEGACY_BOT_MEDIA_PREFIX,
  characterPublicUrl,
  getContentTypeForExtension,
  mediaKeysForRead,
} from "./config";
import type { StorageObject, StorageProvider } from "./types";

const UPLOAD_DIR_CHARACTERS = path.join(process.cwd(), "public", "uploads", "characters");
const UPLOAD_DIR_LEGACY_BOTS = path.join(process.cwd(), "public", "uploads", "bots");

function diskPathForKey(key: string, baseDir: string): string | null {
  const match = key.match(/^(?:characters|bots)\/([a-zA-Z0-9_-]+)\.([a-z]+)$/);
  if (!match) return null;
  const ext = match[2];
  if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) return null;
  return path.join(baseDir, `${match[1]}.${ext}`);
}

function diskPathsForRead(key: string): string[] {
  const paths: string[] = [];
  for (const candidate of mediaKeysForRead(key)) {
    if (candidate.startsWith(CHARACTER_MEDIA_PREFIX)) {
      const p = diskPathForKey(candidate, UPLOAD_DIR_CHARACTERS);
      if (p) paths.push(p);
    }
    if (candidate.startsWith(LEGACY_BOT_MEDIA_PREFIX)) {
      const p = diskPathForKey(candidate, UPLOAD_DIR_LEGACY_BOTS);
      if (p) paths.push(p);
    }
  }
  return paths;
}

export class LocalStorageProvider implements StorageProvider {
  async putObject(key: string, body: Buffer, contentType: string): Promise<string> {
    const filePath = diskPathForKey(key, UPLOAD_DIR_CHARACTERS);
    if (!filePath) throw new Error("Invalid storage key");

    await mkdir(UPLOAD_DIR_CHARACTERS, { recursive: true });
    await writeFile(filePath, body);

    const ext = path.extname(filePath).slice(1);
    const characterId = path.basename(filePath, path.extname(filePath));
    void contentType;
    return characterPublicUrl(characterId, ext);
  }

  async deleteObject(key: string): Promise<void> {
    for (const baseDir of [UPLOAD_DIR_CHARACTERS, UPLOAD_DIR_LEGACY_BOTS]) {
      const filePath = diskPathForKey(key, baseDir);
      if (!filePath) continue;
      try {
        await unlink(filePath);
      } catch {
        // ignore missing files
      }
    }
  }

  async getObject(key: string): Promise<StorageObject | null> {
    for (const filePath of diskPathsForRead(key)) {
      try {
        const body = await readFile(filePath);
        const ext = path.extname(filePath).slice(1);
        return {
          body,
          contentType: getContentTypeForExtension(ext),
        };
      } catch {
        // try next legacy path
      }
    }
    return null;
  }
}
