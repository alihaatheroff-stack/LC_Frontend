import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "lifecoordination-frontendv1", "dist");
const dest = join(root, "public", "v1");

if (!existsSync(src)) {
  console.error("Missing lifecoordination-frontendv1/dist. Run the v1 build first.");
  process.exit(1);
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
cpSync(src, dest, { recursive: true });
console.log(`Copied v1 build → ${dest}`);
