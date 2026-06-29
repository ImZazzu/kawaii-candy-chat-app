import { isS3StorageEnabled } from "./config";
import { LocalStorageProvider } from "./local-provider";
import { S3StorageProvider } from "./s3-provider";
import type { StorageProvider } from "./types";

let provider: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (!provider) {
    if (!isS3StorageEnabled()) {
      if (process.env.NODE_ENV === "production") {
        throw new Error(
          "S3 storage is not configured. Set BUCKET_ENDPOINT, BUCKET_NAME, BUCKET_ACCESS_KEY_ID, and BUCKET_SECRET_ACCESS_KEY in production."
        );
      }
      provider = new LocalStorageProvider();
    } else {
      provider = new S3StorageProvider();
    }
  }
  return provider;
}

export * from "./config";
