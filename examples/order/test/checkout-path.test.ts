import path from "node:path";
import { expect, it } from "vitest";
import { checkoutPath } from "../scripts/checkout-path.ts";

// spec/index.md, "Story: Check out"
it("anchors pnpm's checkout launcher and preserves the order of all other search paths", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const bin = path.join(root, "node_modules", ".bin");
  for (const prefix of [[], [bin]]) {
    const rest = [import.meta.dirname, "", "other", "./node_modules/.bin-extra"];
    const inherited = [...prefix, "./node_modules/.bin", ...rest].join(path.delimiter);
    expect(checkoutPath(root, inherited).split(path.delimiter)).toEqual([...prefix, bin, ...rest]);
  }
});
