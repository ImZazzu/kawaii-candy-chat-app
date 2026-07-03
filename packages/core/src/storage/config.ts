export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

export const ALLOWED_IMAGE_EXTENSIONS = new Set(ALLOWED_IMAGE_TYPES.values());

const MEDIA_OBJECT_PATTERN = /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/;

/** Current object prefix in S3 / local uploads. */
export const CHARACTER_MEDIA_PREFIX = "characters/";

/** Persona avatar prefix in S3 / local uploads. */
export const PERSONA_MEDIA_PREFIX = "personas/";

/** Legacy prefix from before Bot → Character rename (read + delete only). */
export const LEGACY_BOT_MEDIA_PREFIX = "bots/";

export function isS3StorageEnabled(): boolean {
  return Boolean(
    process.env.BUCKET_ENDPOINT &&
      process.env.BUCKET_NAME &&
      process.env.BUCKET_ACCESS_KEY_ID &&
      process.env.BUCKET_SECRET_ACCESS_KEY
  );
}

export function getExtensionForContentType(contentType: string): string | undefined {
  return ALLOWED_IMAGE_TYPES.get(contentType);
}

export function getContentTypeForExtension(ext: string): string {
  switch (ext) {
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    default:
      return "application/octet-stream";
  }
}

export function characterObjectKey(characterId: string, ext: string): string {
  return `${CHARACTER_MEDIA_PREFIX}${characterId}.${ext}`;
}

export function characterPublicUrl(characterId: string, ext: string): string {
  if (isS3StorageEnabled()) {
    return `/api/media/characters/${characterId}.${ext}`;
  }
  return `/uploads/characters/${characterId}.${ext}`;
}

export function personaObjectKey(personaId: string, ext: string): string {
  return `${PERSONA_MEDIA_PREFIX}${personaId}.${ext}`;
}

export function personaPublicUrl(personaId: string, ext: string): string {
  if (isS3StorageEnabled()) {
    return `/api/media/personas/${personaId}.${ext}`;
  }
  return `/uploads/personas/${personaId}.${ext}`;
}

export function isAllowedPersonaMediaKey(key: string): boolean {
  if (!key.startsWith(PERSONA_MEDIA_PREFIX)) return false;
  const rest = key.slice(PERSONA_MEDIA_PREFIX.length);
  return MEDIA_OBJECT_PATTERN.test(rest);
}

export function isAllowedMediaKey(key: string): boolean {
  return isAllowedCharacterMediaKey(key) || isAllowedPersonaMediaKey(key);
}

export function personaMediaKeysForDelete(personaId: string, ext: string): string[] {
  return [`${PERSONA_MEDIA_PREFIX}${personaId}.${ext}`];
}

/** Accepts current `characters/…` keys and legacy `bots/…` keys (pre-rename uploads). */
export function isAllowedCharacterMediaKey(key: string): boolean {
  for (const prefix of [CHARACTER_MEDIA_PREFIX, LEGACY_BOT_MEDIA_PREFIX]) {
    if (!key.startsWith(prefix)) continue;
    const rest = key.slice(prefix.length);
    if (MEDIA_OBJECT_PATTERN.test(rest)) return true;
  }
  return false;
}

export function joinMediaPath(segments: string[]): string | null {
  if (segments.length === 0) return null;
  if (segments.some((segment) => segment === ".." || segment === "." || segment.includes("\\"))) {
    return null;
  }
  const key = segments.join("/");
  return isAllowedMediaKey(key) ? key : null;
}

/** Keys to try when reading (new path first, then legacy S3 prefix). */
export function mediaKeysForRead(key: string): string[] {
  if (!isAllowedCharacterMediaKey(key)) return [];

  const keys = [key];
  if (key.startsWith(CHARACTER_MEDIA_PREFIX)) {
    const legacy = `${LEGACY_BOT_MEDIA_PREFIX}${key.slice(CHARACTER_MEDIA_PREFIX.length)}`;
    if (legacy !== key) keys.push(legacy);
  }
  return keys;
}

/** Keys to clear when replacing an image (covers rename-era duplicates). */
export function mediaKeysForDelete(characterId: string, ext: string): string[] {
  return [
    `${CHARACTER_MEDIA_PREFIX}${characterId}.${ext}`,
    `${LEGACY_BOT_MEDIA_PREFIX}${characterId}.${ext}`,
  ];
}

/** Normalize stored image URLs after the public path rename (display + DB cleanup). */
export function normalizeCharacterImageUrl(imageUrl: string | null | undefined): string | null {
  if (!imageUrl) return null;
  return imageUrl
    .replace("/api/media/bots/", "/api/media/characters/")
    .replace("/uploads/bots/", "/uploads/characters/");
}

export function normalizePersonaImageUrl(imageUrl: string | null | undefined): string | null {
  if (!imageUrl) return null;
  return imageUrl;
}
