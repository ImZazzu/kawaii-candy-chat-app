export interface StorageObject {
  body: Buffer;
  contentType: string;
}

export interface StorageProvider {
  putObject(key: string, body: Buffer, contentType: string): Promise<string>;
  deleteObject(key: string): Promise<void>;
  getObject(key: string): Promise<StorageObject | null>;
}
