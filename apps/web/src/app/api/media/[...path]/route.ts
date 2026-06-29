import { getStorageProvider, joinMediaPath } from "@kawaii/core/storage/server";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const key = joinMediaPath(path);
  if (!key) {
    return new Response("Not found", { status: 404 });
  }

  const object = await getStorageProvider().getObject(key);
  if (!object) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(new Uint8Array(object.body), {
    headers: {
      "Content-Type": object.contentType,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
