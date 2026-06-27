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
  "c__Users_Matthew_AppData_Roaming_Cursor_User_workspaceStorage_fcd3d2dc47d06b19798ad0c78b89a211_images_icon-90a1f18c-9555-40c6-a88d-d9f0a29ec486.png"
);

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

const pixels = new Uint8Array(data);
const threshold = 35;

for (let i = 0; i < pixels.length; i += 4) {
  const r = pixels[i];
  const g = pixels[i + 1];
  const b = pixels[i + 2];
  if (r <= threshold && g <= threshold && b <= threshold) {
    pixels[i + 3] = 0;
  }
}

async function render(size) {
  return sharp(Buffer.from(pixels), {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .resize(size, size, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
}

const sizes = [16, 32, 48];
const pngBuffers = await Promise.all(sizes.map(render));

// Minimal ICO writer (PNG-embedded ICO entries)
function buildIco(pngs) {
  const count = pngs.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const entries = [];
  let offset = 6 + count * 16;

  for (let i = 0; i < count; i++) {
    const png = pngs[i];
    const size = sizes[i];
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size === 256 ? 0 : size, 0);
    entry.writeUInt8(size === 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += png.length;
  }

  return Buffer.concat([header, ...entries, ...pngs]);
}

const ico = buildIco(pngBuffers);
const favicon32 = pngBuffers[1];

writeFileSync(join(root, "public", "favicon.ico"), ico);
writeFileSync(join(root, "public", "favicon.png"), favicon32);

const check = readFileSync(join(root, "public", "favicon.ico"));
console.log("favicon.ico bytes:", check.length, "magic:", check.slice(0, 4).toString("hex"));
console.log("favicon.png bytes:", favicon32.length, "png magic:", favicon32.slice(0, 4).toString("hex"));
