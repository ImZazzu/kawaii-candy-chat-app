import { getOpenRouterApiKey } from "./openrouter-client";

export interface GenerateImageInput {
  model: string;
  prompt: string;
  aspectRatio?: string;
  resolution?: string;
}

export interface GeneratedImage {
  buffer: Buffer;
  contentType: string;
}

interface OpenRouterImageData {
  b64_json?: string;
  url?: string;
  mime_type?: string;
}

interface OpenRouterImageResponse {
  data?: OpenRouterImageData[];
  error?: { message?: string };
}

function contentTypeFromMime(mime?: string): string {
  if (mime === "image/webp") return "image/webp";
  if (mime === "image/jpeg" || mime === "image/jpg") return "image/jpeg";
  return "image/png";
}

async function fetchImageFromUrl(url: string): Promise<GeneratedImage> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to download generated image");
  }
  const contentType = res.headers.get("content-type") ?? "image/png";
  const buffer = Buffer.from(await res.arrayBuffer());
  return { buffer, contentType };
}

function parseImageData(item: OpenRouterImageData): Promise<GeneratedImage> {
  if (item.b64_json) {
    return Promise.resolve({
      buffer: Buffer.from(item.b64_json, "base64"),
      contentType: contentTypeFromMime(item.mime_type),
    });
  }
  if (item.url) {
    return fetchImageFromUrl(item.url);
  }
  throw new Error("OpenRouter returned no image data");
}

export async function generateImage(input: GenerateImageInput): Promise<GeneratedImage> {
  const apiKey = await getOpenRouterApiKey();

  const res = await fetch("https://openrouter.ai/api/v1/images", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: input.model,
      prompt: input.prompt,
      aspect_ratio: input.aspectRatio ?? "4:5",
      resolution: input.resolution,
      output_format: "png",
    }),
  });

  const payload = (await res.json()) as OpenRouterImageResponse;
  if (!res.ok) {
    throw new Error(payload.error?.message ?? "Image generation failed");
  }

  const first = payload.data?.[0];
  if (!first) {
    throw new Error("OpenRouter returned an empty image response");
  }

  return parseImageData(first);
}
