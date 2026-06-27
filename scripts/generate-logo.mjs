import sharp from "sharp";
import { writeFileSync, readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const src = join(
  root,
  "..",
  ".cursor",
  "projects",
  "c-Users-Matthew-AI-GOONER-WEBSITE",
  "assets",
  "c__Users_Matthew_AppData_Roaming_Cursor_User_workspaceStorage_fcd3d2dc47d06b19798ad0c78b89a211_images_kawaiicandy_logo_transparent-2993e637-69c9-4899-b093-a147503349f4.png"
);

const BLACK_THRESHOLD = 48;
const WHITE_THRESHOLD = 190;
const LIGHT_GRAY_LUMINANCE = 170;
const LIGHT_GRAY_CHROMA = 45;

function shouldMakeTransparent(r, g, b) {
  if (r <= BLACK_THRESHOLD && g <= BLACK_THRESHOLD && b <= BLACK_THRESHOLD) {
    return true;
  }

  if (r >= WHITE_THRESHOLD && g >= WHITE_THRESHOLD && b >= WHITE_THRESHOLD) {
    return true;
  }

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const luminance = (r + g + b) / 3;

  return luminance > LIGHT_GRAY_LUMINANCE && max - min < LIGHT_GRAY_CHROMA;
}

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const pixels = new Uint8Array(data);

for (let i = 0; i < pixels.length; i += 4) {
  const r = pixels[i];
  const g = pixels[i + 1];
  const b = pixels[i + 2];
  if (shouldMakeTransparent(r, g, b)) {
    pixels[i + 3] = 0;
  }
}

const trimmed = await sharp(Buffer.from(pixels), {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .trim({ threshold: 1 })
  .png({ compressionLevel: 9 })
  .toBuffer();

writeFileSync(join(root, "public", "logo.png"), trimmed);

const meta = await sharp(trimmed).metadata();
const brandPath = join(root, "src", "lib", "brand.ts");
let brandSrc = readFileSync(brandPath, "utf8");

if (!brandSrc.includes("BRAND_LOGO_WIDTH")) {
  brandSrc = brandSrc.replace(
    'export const BRAND_LOGO_ALT = "kawaiicandy.ai";',
    `export const BRAND_LOGO_ALT = "kawaiicandy.ai";\nexport const BRAND_LOGO_WIDTH = ${meta.width};\nexport const BRAND_LOGO_HEIGHT = ${meta.height};`
  );
} else {
  brandSrc = brandSrc
    .replace(/export const BRAND_LOGO_WIDTH = \d+;/, `export const BRAND_LOGO_WIDTH = ${meta.width};`)
    .replace(/export const BRAND_LOGO_HEIGHT = \d+;/, `export const BRAND_LOGO_HEIGHT = ${meta.height};`);
}

writeFileSync(brandPath, brandSrc);

console.log(
  JSON.stringify({
    width: meta.width,
    height: meta.height,
    hasAlpha: meta.hasAlpha,
    outputBytes: trimmed.length,
  })
);
