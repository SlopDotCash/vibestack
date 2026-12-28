import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { previewEntryCode, siblingMetaFile } from "../src/preview.ts";

const tmpDirs: string[] = [];

function project(files: string[]): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "studio-preview-"));
  tmpDirs.push(root);
  for (const rel of files) {
    const target = path.join(root, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, "export {};\n");
  }
  return root;
}

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe("standalone Layout preview metadata", () => {
  it("finds metadata by exported component name, not only by file stem", () => {
    const root = project(["src/sections.tsx", "src/BatchSection.meta.tsx"]);
    expect(siblingMetaFile(root, "src/sections.tsx", "BatchSection")).toBe("src/BatchSection.meta.tsx");
  });

  it("still finds metadata by file stem when the name has none", () => {
    const root = project(["src/Button.tsx", "src/Button.meta.ts"]);
    expect(siblingMetaFile(root, "src/Button.tsx", "Button")).toBe("src/Button.meta.ts");
  });

  it("refuses a component name that could escape the component directory", () => {
    const root = project(["src/sections.tsx", "secret.meta.tsx"]);
    expect(siblingMetaFile(root, "src/sections.tsx", "../secret")).toBeNull();
  });

  it("applies the metadata decorator around the previewed component", () => {
    const code = previewEntryCode(new Set());
    expect(code).toContain("meta.decorator");
    expect(code).toContain("decorator(() =>");
  });
});
