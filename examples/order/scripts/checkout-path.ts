import path from "node:path";

// spec/index.md, "Story: Check out"
export function checkoutPath(root: string, value: string) {
  const bin = path.join(root, "node_modules", ".bin");
  return value.split(path.delimiter).map((entry) => entry === "./node_modules/.bin" || entry === "." + path.sep + "node_modules" + path.sep + ".bin"
    ? bin : entry).join(path.delimiter);
}
