/**
 * Copies the Firebase web config from .env.local to the linked Vercel project
 * and redeploys production. Run it yourself: npm run vercel:env
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const variables = readFileSync(".env.local", "utf8")
  .split(/\r?\n/)
  .map((line) => line.match(/^\s*(NEXT_PUBLIC_FIREBASE_\w+)\s*=\s*(.*?)\s*$/))
  .filter(Boolean)
  .map(([, name, value]) => ({ name, value: value.replace(/^(["'])(.*)\1$/, "$2") }))
  .filter(({ value }) => value);

if (variables.length === 0) {
  console.error("No NEXT_PUBLIC_FIREBASE_* values found in .env.local");
  process.exit(1);
}

function vercel(command, input) {
  // The command contains only variable names; values are passed through stdin.
  const result = spawnSync(`vercel ${command}`, { shell: true, input, stdio: ["pipe", "inherit", "inherit"] });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

for (const { name, value } of variables) {
  vercel(`env add ${name} --environment production --no-sensitive --force --yes`, value);
}
console.log(`Saved ${variables.length} variables. Redeploying…`);
vercel("deploy --prod --yes");
