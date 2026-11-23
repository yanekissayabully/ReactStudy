import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = join(".next", "static");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const files = walk(root)
  .map((f) => relative(root, f).split(sep).join("/"))
  .filter((f) => /\.(?:js|css|woff2?)$/.test(f))
  .map((f) => `/_next/static/${f}`)
  .sort();

writeFileSync(join(root, "precache-manifest.json"), JSON.stringify(files));
console.log(`precache-manifest.json: ${files.length} files`);
