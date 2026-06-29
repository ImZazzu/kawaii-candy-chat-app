export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

export const ALLOWED_IMAGE_EXTENSIONS = new Set(ALLOWED_IMAGE_TYPES.values());

const CHARACTER_MEDIA_KEY_PATTERN = /^characters\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/;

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
  return `characters/${characterId}.${ext}`;
}

export function characterPublicUrl(characterId: string, ext: string): string {
  if (isS3StorageEnabled()) {
    return `/api/media/characters/${characterId}.${ext}`;
  }
  return `/uploads/characters/${characterId}.${ext}`;
}

export function isAllowedCharacterMediaKey(key: string): boolean {
  return CHARACTER_MEDIA_KEY_PATTERN.test(key);
}

export function joinMediaPath(segments: string[]): string | null {
  if (segments.length === 0) return null;
  if (segments.some((segment) => segment === ".." || segment === "." || segment.includes("\\"))) {
    return null;
  }
  const key = segments.join("/");
  return isAllowedCharacterMediaKey(key) ? key : null;
}
