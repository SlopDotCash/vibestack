import fs from "node:fs";
import path from "node:path";
import { collectFiles, syncTree } from "./sync.mjs";

const pkgRoot = path.resolve(import.meta.dirname, "..");
const packages = path.resolve(pkgRoot, "../../template/packages");
const assets = path.join(pkgRoot, "assets");
const checked = path.join(assets, "checked-ui");
if ([assets, checked].some((dir) => fs.lstatSync(dir, { throwIfNoEntry: false })?.isSymbolicLink())
  || (fs.existsSync(checked) && fs.readdirSync(checked, { recursive: true, withFileTypes: true }).some((entry) => entry.isSymbolicLink()))) {
  throw new Error("Refusing to publish checked UI assets through a symlink");
}

const ui = path.join(packages, "ui");
const files = new Map([
  ["package.json", path.join(ui, "package.json")],
  ["styles.css", path.join(ui, "styles.css")],
  ["tokens.json", path.join(packages, "design-system/tokens.json")],
]);
const source = path.join(ui, "src");
if (!fs.lstatSync(source).isDirectory()) throw new Error("Expected a checked UI source directory");
const sources = collectFiles(source, (file, entry) => {
  if (entry.isSymbolicLink()) throw new Error("Unexpected link in checked UI source: " + file);
  return entry.isDirectory() || (/\.tsx?$/.test(file) && !/\.(stories|spec|test)\.tsx?$/.test(file));
});
for (const [rel, file] of sources) files.set(path.join("src", rel), file);
for (const file of files.values()) {
  if (!fs.lstatSync(file).isFile() || fs.realpathSync(file) !== file) throw new Error("Expected a regular checked UI file: " + file);
}
syncTree(files, checked);
