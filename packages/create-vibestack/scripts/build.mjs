import { Buffer } from "node:buffer";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import { excludedEntry } from "../src/excluded.ts";
import { exampleDigest } from "../src/examples.ts";
import { EXAMPLES } from "../src/plan.ts";

function needsWrite(file, size, bytes) {
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!stat) return true;
  if (stat.isFile() && stat.nlink === 1 && stat.size === size && fs.readFileSync(file).equals(bytes())) return false;
  fs.rmSync(file, { recursive: true, force: true });
  return true;
}

function syncDirectory(srcDir, destDir, options = {}, keep = new Set()) {
  const { mapName = (name) => name } = options;
  const dest = fs.lstatSync(destDir, { throwIfNoEntry: false });
  if (dest && !dest.isDirectory()) fs.rmSync(destDir, { force: true });
  let ensuredDir = false;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (excludedEntry(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    if (options.include && !options.include(srcPath, entry)) continue;
    const destName = mapName(entry.name);
    const destPath = path.join(destDir, destName);
    if (entry.isDirectory()) {
      if (syncDirectory(srcPath, destPath, options)) {
        keep.add(destName);
        ensuredDir = true;
      }
    } else if (entry.isFile()) {
      if (!ensuredDir) {
        fs.mkdirSync(destDir, { recursive: true });
        ensuredDir = true;
      }
      keep.add(destName);
      if (needsWrite(destPath, fs.statSync(srcPath).size, () => fs.readFileSync(srcPath))) {
        fs.copyFileSync(srcPath, destPath, fs.constants.COPYFILE_FICLONE | fs.constants.COPYFILE_EXCL);
      }
    }
  }
  if (keep.size === 0) {
    fs.rmSync(destDir, { recursive: true, force: true });
    return false;
  }
  if (fs.existsSync(destDir)) {
    for (const existing of fs.readdirSync(destDir, { withFileTypes: true })) {
      if (!keep.has(existing.name)) {
        fs.rmSync(path.join(destDir, existing.name), { recursive: true, force: true });
      }
    }
  }
  return true;
}

const pkgDir = path.resolve(import.meta.dirname, "..");
const srcDir = path.join(pkgDir, "src");
const distDir = path.join(pkgDir, "dist");
const cacheDir = path.join(pkgDir, ".cache");
const buildInfo = path.join(cacheDir, "build.tsbuildinfo");
const bundledTemplateDir = path.join(pkgDir, "template");
const sourceTemplateDir = path.resolve(pkgDir, "..", "..", "template");
const bundledTargetsDir = path.join(pkgDir, "targets");
const sourceTargetsDir = path.resolve(pkgDir, "..", "..", "targets");
const tscBin = createRequire(import.meta.url).resolve("typescript/bin/tsc");
const bundledExamplesDir = path.join(distDir, "examples");

function bundleExamples() {
  const repo = path.resolve(pkgDir, "../..");
  const source = path.join(repo, "examples");
  if (!fs.lstatSync(source).isDirectory()) throw new Error("Expected a regular examples directory.");
  const omit = (name) => excludedEntry(name) || name === "pnpm-lock.yaml"
    || /(?:^|[._-])(?:private|credentials?|secrets?|local)(?:$|[._-])/i.test(name);
  const pending = fs.existsSync(path.join(repo, ".git"))
    ? new Set(execFileSync("git", ["ls-files", "-z", "--", ...EXAMPLES.map((name) => "examples/" + name + "/")], { cwd: repo, encoding: "utf8" })
      .split("\0").filter((file) => file && !file.split("/").some(omit)))
    : undefined;
  const folders = new Set([".storybook", "apps", "crates", "deploy", "emulators", "prototype", "scripts", "spec", "src", "test", "tests"]);
  const settings = new Set([
    ".gitignore", ".nvmrc", ".env.example", "Cargo.lock", "Cargo.toml", "Dockerfile", "README.md", "alchemy.run.ts", "design.md",
    "eslint.config.js", "package.json", "pnpm-workspace.yaml", "pyproject.toml", "pyrightconfig.json", "rust-toolchain.toml",
    "tokens.json", "tsconfig.json", "uv.lock", "vibestack.json", "vite.config.ts", "vitest.config.ts",
  ]);
  syncDirectory(source, bundledExamplesDir, {
    mapName: (name) => name === ".gitignore" ? "_gitignore" : name,
    include(file, entry) {
      const parts = path.relative(source, file).split(path.sep);
      if (parts.length === 1) return entry.isDirectory() && EXAMPLES.includes(entry.name);
      if (omit(entry.name)) return false;
      if (entry.isDirectory()) return parts.length === 2 ? folders.has(entry.name) : !entry.name.startsWith(".");
      const asset = parts.length > 2 && !entry.name.startsWith(".") && (/^(?:_headers|lock\.json|manifest\.json)$/.test(entry.name)
        || /\.(?:css|dfy|html|js|jsonl|md|mjs|mts|py|rs|ts|tsx|vibe)$/.test(entry.name));
      return entry.isFile() && (settings.has(entry.name) || asset) && (!pending || pending.delete("examples/" + parts.join("/")));
    },
  }, new Set(EXAMPLES.map((name) => name + ".sha256")));
  if (pending?.size) throw new Error("Tracked example file missing or outside the package rules: " + pending.values().next().value);
  for (const name of EXAMPLES) {
    const file = path.join(bundledExamplesDir, name + ".sha256");
    const digest = Buffer.from(exampleDigest(path.join(bundledExamplesDir, name)) + "\n");
    if (needsWrite(file, digest.length, () => digest)) fs.writeFileSync(file, digest, { flag: "wx" });
  }
}

function removeOrphanedOutputs(dir, rootDir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, item.name);
    if (abs === bundledExamplesDir) continue;
    if (item.isDirectory()) {
      removeOrphanedOutputs(abs, rootDir);
      if (fs.readdirSync(abs).length === 0) fs.rmdirSync(abs);
      continue;
    }
    if (!/\.(?:js|d\.ts)$/.test(item.name)) continue;
    const sourceRel = path.relative(rootDir, abs).replace(/(?:\.d\.ts|\.js)$/, ".ts");
    if (!fs.existsSync(path.join(srcDir, sourceRel))) fs.rmSync(abs, { force: true });
  }
}

if (fs.lstatSync(distDir, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error("Expected a regular dist directory.");
fs.mkdirSync(distDir, { recursive: true });
fs.mkdirSync(cacheDir, { recursive: true });
removeOrphanedOutputs(distDir, distDir);

if (!fs.existsSync(sourceTemplateDir)) {
  throw new Error(`Starter template directory not found: ${sourceTemplateDir}`);
}

const runTsc = () => new Promise((resolve, reject) => {
  const child = spawn(
    process.execPath,
    [
      tscBin,
      "-p",
      path.join(pkgDir, "tsconfig.build.json"),
      "--outDir",
      distDir,
      "--incremental",
      "--tsBuildInfoFile",
      buildInfo,
    ],
    { cwd: pkgDir, stdio: "inherit" },
  );
  child.once("error", reject);
  child.once("exit", (code, signal) => {
    if (code === 0) resolve();
    else reject(new Error(`tsc exited with ${code ?? signal}`));
  });
});

await Promise.all([
  Promise.resolve().then(bundleExamples),
  runTsc().then(() => {
    const cliOut = path.join(distDir, "cli.js");
    if ((fs.statSync(cliOut).mode & 0o777) !== 0o755) {
      fs.chmodSync(cliOut, 0o755);
    }
  }),
  Promise.resolve().then(() => {
    syncDirectory(sourceTemplateDir, bundledTemplateDir, {
      mapName: (name) => (name === ".gitignore" ? "_gitignore" : name),
    });
  }),
  Promise.resolve().then(() => {
    if (fs.existsSync(sourceTargetsDir) && fs.statSync(sourceTargetsDir).isDirectory()) {
      syncDirectory(sourceTargetsDir, bundledTargetsDir, {
        mapName: (name) => (name === ".gitignore" ? "_gitignore" : name),
      });
    } else {
      fs.rmSync(bundledTargetsDir, { recursive: true, force: true });
    }
  }),
]);
