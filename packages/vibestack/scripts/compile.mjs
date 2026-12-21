import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import { promisify } from "node:util";

const run = promisify(execFile);

export async function compile(root) {
  const config = path.join(root, "tsconfig.build.json");
  const tsc = createRequire(config).resolve("typescript/bin/tsc");
  const cache = path.join(root, ".cache");
  const stage = path.join(cache, "dist-stage");
  const info = path.join(cache, "build.tsbuildinfo");
  const stamp = info + ".sha256";
  for (const dir of [cache, stage]) {
    if (fs.lstatSync(dir, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error("Redirected build directory " + dir);
    fs.mkdirSync(dir, { recursive: true });
  }

  function fingerprint() {
    const hash = createHash("sha256").update(fs.readFileSync(config)).update(fs.readFileSync(info));
    for (const name of fs.readdirSync(stage, { recursive: true }).sort()) {
      const file = path.join(stage, name);
      const stat = fs.lstatSync(file);
      if (stat.isDirectory()) continue;
      if (!stat.isFile() || stat.nlink !== 1 || !fs.existsSync(path.join(root, "src", name.replace(/(?:\.d\.ts|\.js)$/, ".ts")))) return;
      hash.update(JSON.stringify([name, stat.size])).update(fs.readFileSync(file));
    }
    return hash.digest("hex");
  }

  const regular = (file) => {
    const stat = fs.lstatSync(file, { throwIfNoEntry: false });
    return stat?.isFile() && stat.nlink === 1;
  };
  const saved = regular(stamp) ? fs.readFileSync(stamp, "utf8") : undefined;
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
  if (!current) throw new Error("Unexpected output in " + stage);
  if (saved !== current || !regular(stamp)) fs.writeFileSync(stamp, current);
  return stage;
}
