import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { EXAMPLES, TARGET_MANIFEST_FILES, type ExampleName } from "./plan.ts";

export function bundledExample(packageRoot: string, name: ExampleName): string {
  const root = path.join(packageRoot, "dist", "examples");
  const directory = path.join(root, name);
  const receipt = directory + ".sha256";
  if (!EXAMPLES.includes(name) || !fs.lstatSync(root, { throwIfNoEntry: false })?.isDirectory()
    || !fs.lstatSync(receipt, { throwIfNoEntry: false })?.isFile()
    || fs.readFileSync(receipt, "utf8").trim() !== exampleDigest(directory)) {
    throw new Error("Missing or corrupt bundled example: " + name + ". Reinstall create-vibestack.");
  }
  return directory;
}

export function exampleDigest(root: string): string {
  const hash = createHash("sha256");
  const files = new Set<string>();
  const visit = (dir: string, prefix: string) => {
    for (const name of fs.readdirSync(dir).sort()) {
      const relative = prefix + name;
      const file = path.join(dir, name);
      const stat = fs.lstatSync(file);
      if (stat.isDirectory()) visit(file, relative + "/");
      else if (stat.isFile()) {
        files.add(relative);
        hash.update(JSON.stringify([relative, stat.size])).update(fs.readFileSync(file));
      } else throw new Error("Unexpected link or special file in example: " + relative);
    }
  };
  if (!fs.lstatSync(root, { throwIfNoEntry: false })?.isDirectory()) throw new Error("Missing example directory: " + root);
  visit(root, "");
  if (!TARGET_MANIFEST_FILES.some((file) => files.has(file))
    || !["spec/index.md", "spec/lock.json", "prototype/index.html"].every((file) => files.has(file))) {
    throw new Error("Incomplete example directory: " + root);
  }
  return hash.digest("hex");
}
