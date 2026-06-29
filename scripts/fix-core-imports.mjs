import fs from "node:fs";
import path from "node:path";

const coreSrc = path.resolve(import.meta.dirname, "../packages/core/src");

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.tsx?$/.test(entry.name)) files.push(full);
  }
  return files;
}

function toRelative(fromFile, targetPath) {
  const fromDir = path.dirname(fromFile);
  const absTarget = path.join(coreSrc, targetPath);
  let rel = path.relative(fromDir, absTarget).replace(/\\/g, "/");
  if (!rel.startsWith(".")) rel = `./${rel}`;
  return rel;
}

for (const file of walk(coreSrc)) {
  let text = fs.readFileSync(file, "utf8");
  const next = text.replace(/from "(@\/[^"]+)"/g, (match, spec) => {
    const target = spec.slice(2); // remove @/
    const rel = toRelative(file, target);
    return `from "${rel}"`;
  });
  if (next !== text) {
    fs.writeFileSync(file, next);
    console.log("fixed", path.relative(coreSrc, file));
  }
}

console.log("done");
