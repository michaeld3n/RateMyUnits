// Local dev server that reads PRODUCTION data (.env.local) instead of staging
// (.env.development.local). Use it to view real numbers; don't submit test content here.
// Variables already in process.env take precedence over Next's .env files.
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";

for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split("\n")) {
  const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
  if (match) process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
}
const port = process.env.PORT || "4319";
const child = spawn("npx", ["next", "dev", "--turbopack", "--hostname", "localhost", "--port", port], {
  stdio: "inherit",
  env: process.env,
});
child.on("exit", (code) => process.exit(code ?? 0));
