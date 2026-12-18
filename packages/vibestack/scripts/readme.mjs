import fs from "node:fs";
import path from "node:path";
import { syncFile } from "./sync.mjs";

const file = path.resolve(import.meta.dirname, "../README.md");
const source = path.resolve(import.meta.dirname, "../../../README.md");
if (fs.realpathSync(source) !== source || fs.lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink()) {
  throw new Error("Refusing to copy a linked package README");
}
syncFile(source, file);
