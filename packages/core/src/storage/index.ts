import { isS3StorageEnabled } from "./config";
import { LocalStorageProvider } from "./local-provider";
import { S3StorageProvider } from "./s3-provider";
import type { StorageProvider } from "./types";

let provider: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (!provider) {
    provider = isS3StorageEnabled() ? new S3StorageProvider() : new LocalStorageProvider();
  }
  return provider;
}

export {
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  characterObjectKey,
  characterPublicUrl,
  getExtensionForContentType,
  isAllowedCharacterMediaKey,
  isS3StorageEnabled,
  joinMediaPath,
} from "./config";
