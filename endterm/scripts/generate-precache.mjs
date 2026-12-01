/**
 * Lists the built assets for the Service Worker. It runs inside `next build`
 * (see next.config.mjs): hosting platforms collect static files before npm's
 * postbuild step, so a later script would be too late.
 */
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

export function generatePrecache(distDir) {
  const root = join(distDir, "static");
  const files = walk(root)
    .map((f) => relative(root, f).split(sep).join("/"))
    .filter((f) => /\.(?:js|css|woff2?)$/.test(f))
    .map((f) => `/_next/static/${f}`)
    .sort();

  writeFileSync(join(root, "precache-manifest.json"), JSON.stringify(files));
  console.log(`precache-manifest.json: ${files.length} files`);
}
