import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  CHARACTER_MEDIA_PREFIX,
  characterPublicUrl,
  mediaKeysForRead,
} from "./config";
import type { StorageObject, StorageProvider } from "./types";

function createS3Client(): S3Client {
  const endpoint = process.env.BUCKET_ENDPOINT;
  const region = process.env.BUCKET_REGION ?? "auto";
  const accessKeyId = process.env.BUCKET_ACCESS_KEY_ID;
  const secretAccessKey = process.env.BUCKET_SECRET_ACCESS_KEY;

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error("S3 storage is not configured");
  }

  return new S3Client({
    region,
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
    forcePathStyle: process.env.BUCKET_FORCE_PATH_STYLE === "true",
  });
}

function getBucketName(): string {
  const bucket = process.env.BUCKET_NAME;
  if (!bucket) throw new Error("BUCKET_NAME is not configured");
  return bucket;
}

function parseCharacterKey(key: string): { characterId: string; ext: string } | null {
  const match = key.match(/^(?:characters|bots)\/([a-zA-Z0-9_-]+)\.([a-z]+)$/);
  if (!match) return null;
  return { characterId: match[1], ext: match[2] };
}

export class S3StorageProvider implements StorageProvider {
  private client = createS3Client();
  private bucket = getBucketName();

  async putObject(key: string, body: Buffer, contentType: string): Promise<string> {
    if (!key.startsWith(CHARACTER_MEDIA_PREFIX)) {
      throw new Error("Invalid storage key");
    }
    const parsed = parseCharacterKey(key);
    if (!parsed) throw new Error("Invalid storage key");

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      })
    );

    return characterPublicUrl(parsed.characterId, parsed.ext);
  }

  async deleteObject(key: string): Promise<void> {
    try {
      await this.client.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: key,
        })
      );
    } catch {
      // ignore missing objects
    }
  }

  private async tryGetObject(key: string): Promise<StorageObject | null> {
    try {
      const result = await this.client.send(
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: key,
        })
      );

      if (!result.Body) return null;

      const bytes = await result.Body.transformToByteArray();
      return {
        body: Buffer.from(bytes),
        contentType: result.ContentType ?? "application/octet-stream",
      };
    } catch {
      return null;
    }
  }

  async getObject(key: string): Promise<StorageObject | null> {
    for (const candidate of mediaKeysForRead(key)) {
      const object = await this.tryGetObject(candidate);
      if (object) return object;
    }
    return null;
  }
}
