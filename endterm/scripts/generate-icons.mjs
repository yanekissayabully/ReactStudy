import { mkdirSync } from "node:fs";
import sharp from "sharp";

const GHOST = `<path d="M16 3C9.5 3 7 8.5 7 15v13l3.2-2.6L13.4 28l2.6-2.6 2.6 2.6 3.2-2.6L25 28V15C25 8.5 22.5 3 16 3Z" fill="#8dffb5"/><circle cx="12.6" cy="13.5" r="1.9" fill="#140d26"/><circle cx="19.4" cy="13.5" r="1.9" fill="#140d26"/><ellipse cx="16" cy="19.3" rx="2.1" ry="2.8" fill="#140d26"/>`;

function svg({ rounded, pad }) {
  const size = 512;
  const scale = (size - pad * 2) / 32;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" ${rounded ? 'rx="96"' : ""} fill="#1e1736"/>
  <g transform="translate(${pad} ${pad}) scale(${scale})">${GHOST}</g>
</svg>`;
}

mkdirSync("public/icons", { recursive: true });

const jobs = [
  ["icon-192.png", 192, { rounded: true, pad: 48 }],
  ["icon-512.png", 512, { rounded: true, pad: 48 }],
  ["maskable-512.png", 512, { rounded: false, pad: 112 }],
  ["apple-touch-icon.png", 180, { rounded: false, pad: 56 }],
];

for (const [file, size, options] of jobs) {
  await sharp(Buffer.from(svg(options))).resize(size, size).png().toFile(`public/icons/${file}`);
  console.log("wrote public/icons/" + file);
}
