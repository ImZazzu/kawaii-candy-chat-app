import { test, expect } from "vitest";
import { ALLOWED_IMAGE_TYPES } from "@kawaii/core/storage/config";

function resolveImageContentType(file: { type: string; name: string }): string {
  if (file.type && ALLOWED_IMAGE_TYPES.has(file.type)) {
    return file.type;
  }

  const ext = file.name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    default:
      return file.type;
  }
}

test("resolveImageContentType falls back to file extension when type is missing", () => {
  expect(resolveImageContentType({ type: "", name: "avatar.webp" })).toBe("image/webp");
  expect(resolveImageContentType({ type: "", name: "photo.JPG" })).toBe("image/jpeg");
});

test("resolveImageContentType prefers explicit mime type", () => {
  expect(resolveImageContentType({ type: "image/png", name: "avatar.webp" })).toBe("image/png");
});
