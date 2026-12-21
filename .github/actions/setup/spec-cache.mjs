import { createHash } from "node:crypto";
import { globSync, lstatSync, readFileSync, realpathSync } from "node:fs";
import { resolve } from "node:path";

const files = globSync(process.env.CACHE_PATHS.trim().split(/\r?\n/)).sort();
const digest = createHash("sha256");
for (const file of files) {
  const stat = lstatSync(file);
  if (!stat.isFile() || realpathSync(file) !== resolve(file)) throw new Error("Unexpected cache entry " + file);
  digest.update(JSON.stringify([file, stat.size])).update(readFileSync(file));
}
process.stdout.write(digest.digest("hex") + "\n");
