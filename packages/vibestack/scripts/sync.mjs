import fs from "node:fs";
import path from "node:path";

function filesEqual(a, b) {
  const statB = fs.statSync(b, { throwIfNoEntry: false });
  if (!statB?.isFile() || fs.statSync(a).size !== statB.size) return false;
  return fs.readFileSync(a).equals(fs.readFileSync(b));
}

export function syncFile(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (!filesEqual(from, to)) {
    fs.copyFileSync(from, to);
  }
}

export function collectFiles(rootDir, filter = () => true, rel = "", out = new Map()) {
  if (!fs.existsSync(rootDir)) return out;
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const srcPath = path.join(rootDir, entry.name);
    if (!filter(srcPath, entry)) continue;
    const nextRel = rel ? path.join(rel, entry.name) : entry.name;
    if (entry.isDirectory()) {
      collectFiles(srcPath, filter, nextRel, out);
    } else if (entry.isFile()) {
      out.set(nextRel, srcPath);
    }
  }
  return out;
}

function pruneExtras(targetDir, expected, rel = "") {
  if (!fs.existsSync(targetDir)) return;
  for (const entry of fs.readdirSync(targetDir, { withFileTypes: true })) {
    const nextRel = rel ? path.join(rel, entry.name) : entry.name;
    const full = path.join(targetDir, entry.name);
    if (entry.isDirectory()) {
      pruneExtras(full, expected, nextRel);
      if (fs.readdirSync(full).length === 0) fs.rmdirSync(full);
    } else if (!expected.has(nextRel)) {
      fs.rmSync(full, { force: true });
    }
  }
}

export function syncTree(filesMap, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const [rel, srcPath] of filesMap) {
    syncFile(srcPath, path.join(destDir, rel));
  }
  pruneExtras(destDir, filesMap);
}
