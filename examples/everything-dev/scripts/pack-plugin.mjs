import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const uiIndex = path.join(root, "apps", "app", "ui", "dist", "index.html");
if (!fs.existsSync(uiIndex)) {
  throw new Error(`Missing built UI bundle at ${uiIndex}. Run \`pnpm build\` first.`);
}

const manifestPath = path.join(root, "apps", "app", "bos.app.ts");
if (!fs.existsSync(manifestPath)) {
  throw new Error(`Missing plugin manifest at ${manifestPath}.`);
}

const mod = await import(pathToFileURL(manifestPath).href);
const manifest = mod.bosApp;
if (
  !manifest
  || typeof manifest.id !== "string"
  || manifest.id.length === 0
  || !Array.isArray(manifest.mounts)
  || manifest.mounts.length === 0
  || !manifest.contract
) {
  throw new Error("Invalid bosApp manifest: expected id, non-empty mounts, and contract.");
}

process.stdout.write(
  `${JSON.stringify({ ok: true, id: manifest.id, mounts: manifest.mounts.length, uiIndex: "apps/app/ui/dist/index.html" })}\n`,
);
