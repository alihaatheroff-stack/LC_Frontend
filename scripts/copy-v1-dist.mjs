import { cpSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const src = resolve("lifecoordination-frontendv1/dist");
const dest = resolve("public/v1");

if (!existsSync(src)) {
  console.error("Missing lifecoordination-frontendv1/dist — run the v1 build first.");
  process.exit(1);
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
cpSync(src, dest, { recursive: true });
console.log("Copied v1 dist to public/v1");
