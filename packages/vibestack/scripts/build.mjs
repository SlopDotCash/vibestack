import fs from "node:fs";
import path from "node:path";
import { compile } from "./compile.mjs";
import { collectFiles, syncFile, syncTree } from "./sync.mjs";

const pkgRoot = path.resolve(import.meta.dirname, "..");
const repoRoot = path.resolve(pkgRoot, "../..");
const srcDir = path.join(pkgRoot, "src");
const distDir = path.join(pkgRoot, "dist");
const assetsDir = path.join(pkgRoot, "assets");

await compile(pkgRoot, (stageDist) => {
  const distFiles = collectFiles(stageDist);
  distFiles.set(path.join("proof", "lib.dfy"), path.join(srcDir, "proof/lib.dfy"));
  for (const source of ["conformance.ts", "machine.ts"]) distFiles.set(source, path.join(srcDir, source));
  for (const asset of ["bootstrap.sh", "shim.sh"]) distFiles.set(path.join("remote", asset), path.join(srcDir, "remote", asset));
  for (const [rel, srcPath] of collectFiles(path.join(srcDir, "std"))) {
    distFiles.set(path.join("std", rel), srcPath);
  }
  syncTree(distFiles, distDir);

  const specOut = path.join(distDir, "spec.js");
  if ((fs.statSync(specOut).mode & 0o777) !== 0o755) {
    fs.chmodSync(specOut, 0o755);
  }
  syncFromRepo();
});

function syncFromRepo() {
  const canonicalSkills = path.join(repoRoot, ".agents/skills");
  if (!fs.existsSync(canonicalSkills)) return;

  if (fs.lstatSync(assetsDir, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error("Refusing to publish assets through a symlink");

  const targetSkills = path.join(assetsDir, "skills");
  const skillFiles = collectFiles(canonicalSkills, (source) => path.basename(source) !== ".DS_Store");
  syncTree(skillFiles, targetSkills);
  syncTree(collectFiles(path.join(repoRoot, "template/patches")), path.join(assetsDir, "patches"));

  for (const [from, to] of [
    [path.join(repoRoot, ".agents/claude-settings.json"), path.join(assetsDir, "claude-settings.json")],
    [path.join(repoRoot, "AGENTS.md"), path.join(assetsDir, "AGENTS.md")],
    [path.join(repoRoot, "SPEC.md"), path.join(assetsDir, "SPEC.md")],
    [path.join(repoRoot, "template/pnpm-workspace.yaml"), path.join(assetsDir, "pnpm-workspace.yaml")],
    [path.join(repoRoot, "LICENSE"), path.join(pkgRoot, "LICENSE")],
  ]) {
    if (fs.existsSync(from)) syncFile(from, to);
  }
}
