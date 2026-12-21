import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import { promisify } from "node:util";
import { withLock } from "../src/remote/lock.ts";

const run = promisify(execFile);

export async function compile(root, publish) {
  const cache = path.join(root, ".cache");
  if (fs.lstatSync(cache, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error("Redirected build directory " + cache);
  return withLock(path.join(cache, "build.lock"), async () => publish(await emit(root, cache)));
}

async function emit(root, cache, cold = false) {
  const config = path.join(root, "tsconfig.build.json");
  const tsc = createRequire(config).resolve("typescript/bin/tsc");
  const stage = path.join(cache, "dist-stage");
  const info = path.join(cache, "build.tsbuildinfo");
  const stamp = info + ".sha256";
  if (fs.lstatSync(stage, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error("Redirected build directory " + stage);
  fs.mkdirSync(stage, { recursive: true });

  function fingerprint() {
    const bytes = fs.readFileSync(info);
    const hash = createHash("sha256").update(fs.readFileSync(config)).update(bytes);
    const pending = expectedOutputs(bytes, cache);
    if (!pending?.size) return;
    for (const name of fs.readdirSync(stage, { recursive: true }).sort()) {
      const file = path.join(stage, name);
      const stat = fs.lstatSync(file);
      if (stat.isDirectory()) continue;
      if (!stat.isFile() || stat.nlink !== 1 || !pending.delete(name)) return;
      hash.update(JSON.stringify([name, stat.size])).update(fs.readFileSync(file));
    }
    if (!pending.size) return hash.digest("hex");
  }

  const regular = (file) => {
    const stat = fs.lstatSync(file, { throwIfNoEntry: false });
    return stat?.isFile() && stat.nlink === 1;
  };
  const saved = !cold && regular(stamp) ? fs.readFileSync(stamp, "utf8") : undefined;
  if (!saved || !regular(info) || saved !== fingerprint()) {
    fs.rmSync(info, { force: true });
    fs.rmSync(stamp, { force: true });
    fs.rmSync(stage, { recursive: true, force: true });
  }
  await run(process.execPath, [tsc, "-p", config, "--outDir", stage, "--incremental", "--tsBuildInfoFile", info], {
    cwd: root, maxBuffer: 8 * 1024 * 1024,
  }).catch((error) => {
    if (error.stdout) process.stdout.write(error.stdout);
    throw error;
  });
  const current = fingerprint();
  if (!current && saved) return emit(root, cache, true);
  if (!current) throw new Error("Unexpected output in " + stage);
  if (saved !== current || !regular(stamp)) fs.writeFileSync(stamp, current);
  return stage;
}

function expectedOutputs(bytes, cache) {
  let build;
  try {
    build = JSON.parse(bytes.toString());
  } catch {
    return;
  }
  if (!Array.isArray(build?.fileNames)) return;
  const root = path.resolve(cache, "../src");
  const outputs = new Set();
  for (const file of build.fileNames) {
    if (typeof file !== "string") return;
    const source = path.relative(root, path.resolve(cache, file));
    if (source.startsWith("..") || path.isAbsolute(source) || !source.endsWith(".ts") || source.endsWith(".d.ts")) continue;
    const name = source.slice(0, -3);
    if (!fs.existsSync(path.resolve(cache, file))) return;
    outputs.add(name + ".js");
    if (build.options?.declaration) outputs.add(name + ".d.ts");
  }
  return outputs;
}
