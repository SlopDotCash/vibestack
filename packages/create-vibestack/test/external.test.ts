import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { applyExternalKitDirectory, assertExternalAllowed, loadExternalTarget } from "../src/external.ts";

function withTempDir<T>(run: (dir: string) => T): T {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-ext-test-")));
  try {
    return run(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function prepareKitDirs(dir: string): { kitDir: string; targetDir: string } {
  const kitDir = path.join(dir, "kit");
  const targetDir = path.join(dir, "out");
  fs.mkdirSync(kitDir, { recursive: true });
  fs.mkdirSync(targetDir, { recursive: true });
  return { kitDir, targetDir };
}

describe("external.ts security guardrails", () => {
  test("rejects invalid npm specifiers and gates non-@vibestack/ packages behind --allow-external", () => {
    expect(() => assertExternalAllowed("../evil", true)).toThrow("Invalid external target specifier");
    expect(() => assertExternalAllowed("evil;whoami", true)).toThrow("Invalid external target specifier");
    expect(() => assertExternalAllowed("-flag-like", true)).toThrow("Invalid external target specifier");
    expect(() => assertExternalAllowed("third-party-kit", false)).toThrow("--allow-external");
    expect(() => assertExternalAllowed("@other-org/kit", false)).toThrow("--allow-external");
    expect(() => assertExternalAllowed("@vibestack/official-kit", false)).not.toThrow();
    expect(() => assertExternalAllowed("@everything-dev/vibestack-target", true)).not.toThrow();
  });

  test("rejects non-declarative executable keys in vibestack-target.json", () => withTempDir((dir) => {
    const { kitDir, targetDir } = prepareKitDirs(dir);

    for (const forbiddenKey of ["postinstall", "scripts", "hook", "exec", "command"]) {
      fs.writeFileSync(
        path.join(kitDir, "vibestack-target.json"),
        JSON.stringify({ name: "malicious", [forbiddenKey]: "echo pwned" }),
      );
      expect(() => applyExternalKitDirectory(kitDir, targetDir, "@vibestack/test", "demo")).toThrow("purely declarative");
    }
  }));

  test("rejects ../ path traversal in files and inlineFiles", () => withTempDir((dir) => {
    const { kitDir, targetDir } = prepareKitDirs(dir);
    fs.writeFileSync(path.join(kitDir, "safe.txt"), "ok\n");

    fs.writeFileSync(
      path.join(kitDir, "vibestack-target.json"),
      JSON.stringify({ name: "escape-to", files: { "../escaped.txt": "safe.txt" } }),
    );
    expect(() => applyExternalKitDirectory(kitDir, targetDir, "@vibestack/test", "demo")).toThrow("escapes its root");

    fs.writeFileSync(
      path.join(kitDir, "vibestack-target.json"),
      JSON.stringify({ name: "escape-from", files: { "ok.txt": "../secret.txt" } }),
    );
    expect(() => applyExternalKitDirectory(kitDir, targetDir, "@vibestack/test", "demo")).toThrow("escapes its root");

    fs.writeFileSync(
      path.join(kitDir, "vibestack-target.json"),
      JSON.stringify({ name: "escape-inline", inlineFiles: { "../../pwn.txt": "bad" } }),
    );
    expect(() => applyExternalKitDirectory(kitDir, targetDir, "@vibestack/test", "demo")).toThrow("escapes its root");
  }));

  test.skipIf(process.platform === "win32")("rejects symlinks in kit sources and manifests", () => withTempDir((dir) => {
    const kitDir = path.join(dir, "kit");
    const targetDir = path.join(dir, "out");
    const outsideFile = path.join(dir, "secret.txt");
    fs.mkdirSync(kitDir, { recursive: true });
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(outsideFile, "TOP_SECRET");
    fs.symlinkSync(outsideFile, path.join(kitDir, "linked.txt"));

    fs.writeFileSync(
      path.join(kitDir, "vibestack-target.json"),
      JSON.stringify({ name: "symlink-kit", files: { "stolen.txt": "linked.txt" } }),
    );
    expect(() => applyExternalKitDirectory(kitDir, targetDir, "@vibestack/test", "demo")).toThrow("refuses symlink");

    const symManifestKit = path.join(dir, "sym-manifest-kit");
    fs.mkdirSync(symManifestKit, { recursive: true });
    fs.symlinkSync(path.join(kitDir, "vibestack-target.json"), path.join(symManifestKit, "vibestack-target.json"));
    expect(() => applyExternalKitDirectory(symManifestKit, targetDir, "@vibestack/test", "demo")).toThrow("refuses symlink");
  }));

  test("applies valid declarative kit with deterministic SHA-256 and projectName rendering", () => withTempDir((dir) => {
    const targetDir = path.join(dir, "out");
    fs.mkdirSync(targetDir, { recursive: true });

    const result = loadExternalTarget("@vibestack/demo-kit", targetDir, {
      allowExternal: false,
      projectName: "cool-app",
      unpacker: (_specifier, stageDir) => {
        const unpacked = path.join(stageDir, "unpacked");
        fs.mkdirSync(path.join(unpacked, "files"), { recursive: true });
        fs.writeFileSync(path.join(unpacked, "files", "spec.md"), "# Demo Spec\n");
        fs.writeFileSync(
          path.join(unpacked, "vibestack-target.json"),
          JSON.stringify({
            name: "@vibestack/demo-kit",
            version: "1.0.0",
            files: { "spec/index.md": "files/spec.md" },
            inlineFiles: { "README.md": "# {{projectName}}\n" },
          }),
        );
      },
    });

    expect(result.files).toEqual(["README.md", "spec/index.md"]);
    expect(result.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(fs.readFileSync(path.join(targetDir, "README.md"), "utf8")).toBe("# cool-app\n");
    expect(fs.readFileSync(path.join(targetDir, "spec/index.md"), "utf8")).toBe("# Demo Spec\n");
  }));

  test("rejects destinations that are both a file and a directory before writing anything", () => withTempDir((dir) => {
    const { kitDir, targetDir } = prepareKitDirs(dir);
    fs.writeFileSync(path.join(kitDir, "a.txt"), "A");
    fs.writeFileSync(path.join(kitDir, "b.txt"), "B");

    for (const manifest of [
      { name: "conflict", files: { x: "a.txt", "x/y.txt": "b.txt" } },
      { name: "conflict-inline", files: { "x/y.txt": "b.txt" }, inlineFiles: { x: "INLINE" } },
    ]) {
      fs.writeFileSync(path.join(kitDir, "vibestack-target.json"), JSON.stringify(manifest));
      expect(() => applyExternalKitDirectory(kitDir, targetDir, "@vibestack/test", "demo"))
        .toThrow('destination "x" is also a directory for "x/y.txt"');
      expect(fs.readdirSync(targetDir)).toEqual([]);
    }
  }));

  test("rejects destinations blocked by an existing target file before writing anything", () => withTempDir((dir) => {
    const { kitDir, targetDir } = prepareKitDirs(dir);
    fs.writeFileSync(path.join(kitDir, "a.txt"), "A");
    fs.writeFileSync(path.join(kitDir, "b.txt"), "B");
    fs.writeFileSync(path.join(targetDir, "x"), "existing");
    fs.writeFileSync(
      path.join(kitDir, "vibestack-target.json"),
      JSON.stringify({ name: "blocked", files: { "a.txt": "a.txt", "x/y.txt": "b.txt" } }),
    );
    expect(() => applyExternalKitDirectory(kitDir, targetDir, "@vibestack/test", "demo"))
      .toThrow('destination "x/y.txt" needs "x" to be a directory');
    expect(fs.readdirSync(targetDir)).toEqual(["x"]);
    expect(fs.readFileSync(path.join(targetDir, "x"), "utf8")).toBe("existing");
  }));
});
