import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { discoverDirectoryTargets, isValidNpmSpecifier, parseArgs } from "../src/plan.ts";

const CWD = "/tmp/workspace";
const VERSION = "0.3.4";

function withTempDir<T>(run: (dir: string) => T): T {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-plan-")));
  try {
    return run(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe("plan.ts flag resolution", () => {
  test("default zero-flag invocation resolves to omakase standard vibelang", () => {
    const cmd = parseArgs(["my-app"], CWD, VERSION);
    expect(cmd.kind).toBe("create");
    if (cmd.kind !== "create") return;
    expect(cmd.usesDefaultOmakase).toBe(true);
    expect(cmd.target).toEqual({ kind: "builtin", name: "standard" });
    expect(cmd.lang).toBe("vibelang");
    expect(cmd.runtime).toBe("effect");
    expect(cmd.modules).toEqual(["alchemy", "design-system"]);
    expect(cmd.withoutModules).toEqual([]);
  });

  test.each([
    ["work/My Cool App", "my-cool-app"],
    ["node_modules", "node_modules-app"],
    ["favicon.ico", "favicon.ico-app"],
    ["http", "http-app"],
    ["!!!", "my-vibestack-app"],
    ["a".repeat(220), "a".repeat(199)],
  ])("derives an npm-compatible project name from %s", (target, name) => {
    expect(parseArgs([target], CWD, VERSION)).toMatchObject({ kind: "create", projectName: name });
  });

  test("maps legacy --mode typescript and --mode specs-only cleanly", () => {
    const tsCmd = parseArgs(["ts-app", "--mode", "typescript", "--no-install"], CWD, VERSION);
    expect(tsCmd.kind).toBe("create");
    if (tsCmd.kind === "create") {
      expect(tsCmd.usesDefaultOmakase).toBe(false);
      expect(tsCmd.target).toEqual({ kind: "builtin", name: "ts-web" });
      expect(tsCmd.lang).toBe("ts");
      expect(tsCmd.runtime).toBe("effect");
      expect(tsCmd.mode).toBe("typescript");
    }

    const specsCmd = parseArgs(["specs-app", "--mode", "specs-only", "--no-install"], CWD, VERSION);
    expect(specsCmd.kind).toBe("create");
    if (specsCmd.kind === "create") {
      expect(specsCmd.target).toEqual({ kind: "builtin", name: "specs-only" });
      expect(specsCmd.lang).toBe("specs-only");
    }
  });

  test("resolves --lang ts --runtime plain and multi-target flags", () => {
    const plain = parseArgs(["plain-app", "--lang", "ts", "--runtime", "plain"], CWD, VERSION);
    expect(plain.kind).toBe("create");
    if (plain.kind === "create") {
      expect(plain.target).toEqual({ kind: "builtin", name: "ts-web" });
      expect(plain.lang).toBe("ts");
      expect(plain.runtime).toBe("plain");
    }

    expect(parseArgs(["app", "--target", "evm", "--runtime", "plain"], CWD, VERSION)).toMatchObject({
      kind: "create", lang: "solidity", runtime: "plain",
    });
    const solidity = parseArgs(["vault", "--lang", "solidity", "--with", "design-system,capacitor"], CWD, VERSION);
    expect(solidity).toMatchObject({
      kind: "create",
      target: { kind: "builtin", name: "evm" },
      lang: "solidity",
      modules: ["design-system", "capacitor"],
    });

    const evm = parseArgs(["vault", "--target", "evm", "--with", "halmos,revm"], CWD, VERSION);
    expect(evm.kind).toBe("create");
    if (evm.kind === "create") {
      expect(evm.target).toEqual({ kind: "builtin", name: "evm" });
      expect(evm.lang).toBe("solidity");
      expect(evm.modules).toEqual(["halmos", "revm"]);
    }

    const cap = parseArgs(["mobile", "--with", "capacitor", "--without", "alchemy"], CWD, VERSION);
    expect(cap.kind).toBe("create");
    if (cap.kind === "create") {
      expect(cap.usesDefaultOmakase).toBe(true);
      expect(cap.modules).toEqual(["design-system", "capacitor"]);
      expect(cap.withoutModules).toEqual(["alchemy"]);
    }

    const ext = parseArgs(["ext-app", "--target", "npm:@vibestack/custom-kit@1.2.3"], CWD, VERSION);
    expect(ext.kind).toBe("create");
    if (ext.kind === "create") {
      expect(ext.target).toEqual({ kind: "external", specifier: "@vibestack/custom-kit@1.2.3" });
    }
  });

  test("rejects illegal flag combinations", () => {
    const cases: readonly (readonly [readonly string[], string])[] = [
      [["app", "--mode", "vibelang", "--runtime", "plain"], "--runtime plain"],
      [["app", "--target", "specs-only", "--runtime", "plain"], "--runtime plain"],
      [["app", "--target", "evm", "--lang", "ts"], "incompatible"],
      [["app", "--mode", "typescript", "--lang", "solidity"], "conflicts"],
      [["app", "--example", "order", "--target", "evm"], "--example cannot be combined"],
      [["app", "--target", "ts-api", "--with", "capacitor"], "requires a web UI target"],
      [["app", "--target", "specs-only", "--with", "alchemy"], "incompatible with --target specs-only"],
      [["app", "--target", "rust", "--runtime", "plain"], "--runtime plain"],
      [["app", "--target", "everything-dev", "--runtime", "plain"], "--runtime plain"],
      [["app", "--target", "everything-dev", "--with", "design-system"], "--with design-system does not apply to --target everything-dev"],
      [["app", "--target", "everything-dev", "--without", "alchemy"], "--without alchemy does not apply to --target everything-dev"],
      [["app", "--target", "rust", "--lang", "python"], "incompatible"],
      [["app", "--mode", "typescript", "--lang", "rust"], "conflicts"],
      [["app", "--example", "order", "--target", "rust"], "--example cannot be combined"],
      [["app", "--with", "alchemy", "--without", "alchemy"], "both --with and --without"],
      [["app", "--target", "rust", "--with", "halmos"], "only valid with --target evm"],
      [["app", "--target", "evm", "--with", "trident"], "only valid with --target solana"],
      [["app", "--target", "rust", "--with", "capacitor"], "requires a web UI target"],
      [["app", "--target", "python", "--with", "alchemy"], "incompatible with --target python"],
      [["app", "--target", "npm:../evil-pkg"], "Invalid external npm package specifier"],
      [["app", "--target", "npm:bad;cmd"], "Invalid external npm package specifier"],
      [["app", "--target", "unknown-target"], "Unknown target"],
    ];

    for (const [argv, expected] of cases) {
      const cmd = parseArgs(argv, CWD, VERSION);
      expect(cmd.kind, `expected error for ${argv.join(" ")}`).toBe("error");
      if (cmd.kind === "error") {
        expect(cmd.message).toContain(expected);
      }
    }
  });

  test("validates npm specifiers strictly", () => {
    expect(isValidNpmSpecifier("@vibestack/kit-demo")).toBe(true);
    expect(isValidNpmSpecifier("@everything-dev/vibestack-target@1.0.0-rc.1")).toBe(true);
    expect(isValidNpmSpecifier("my-kit")).toBe(true);
    expect(isValidNpmSpecifier("../escape")).toBe(false);
    expect(isValidNpmSpecifier("pkg;rm -rf /")).toBe(false);
    expect(isValidNpmSpecifier("UPPERCASE")).toBe(false);
    expect(isValidNpmSpecifier("@scope")).toBe(false);
  });

  test("discovers open-set directory targets dynamically, enforces precedence, and ignores invalid entries", () => withTempDir((targetsRoot) => {
    fs.mkdirSync(path.join(targetsRoot, "my-custom"), { recursive: true });
    fs.writeFileSync(path.join(targetsRoot, "my-custom", "package.json"), JSON.stringify({ name: "my-custom" }));

    fs.mkdirSync(path.join(targetsRoot, "evm"));
    fs.writeFileSync(path.join(targetsRoot, "evm", "vibestack.json"), JSON.stringify({ defaults: { lang: "solidity" } }));
    expect(parseArgs(["app", "--target", "evm"], CWD, VERSION, { targetsRoot })).toMatchObject({
      kind: "create", target: { kind: "directory", name: "evm", dir: path.join(targetsRoot, "evm") },
    });

    fs.mkdirSync(path.join(targetsRoot, "rust-alt"), { recursive: true });
    fs.writeFileSync(path.join(targetsRoot, "rust-alt", "Cargo.toml"), "[package]\nname = \"rust_alt\"\n");

    fs.mkdirSync(path.join(targetsRoot, "py-alt"), { recursive: true });
    fs.writeFileSync(path.join(targetsRoot, "py-alt", "pyproject.toml"), "[project]\nname = \"py-alt\"\n");

    fs.mkdirSync(path.join(targetsRoot, "spec-kit"), { recursive: true });
    fs.writeFileSync(path.join(targetsRoot, "spec-kit", "vibestack.json"), JSON.stringify({ mode: "specs-only" }));

    fs.mkdirSync(path.join(targetsRoot, "rust"), { recursive: true });
    fs.writeFileSync(path.join(targetsRoot, "rust", "Cargo.toml"), "[package]\nname = \"override\"\n");

    fs.mkdirSync(path.join(targetsRoot, "Bad_Name"), { recursive: true });
    fs.writeFileSync(path.join(targetsRoot, "Bad_Name", "package.json"), "{}");

    fs.mkdirSync(path.join(targetsRoot, "no-manifest"), { recursive: true });
    fs.writeFileSync(path.join(targetsRoot, "no-manifest", "README.md"), "# empty\n");

    const discovered = discoverDirectoryTargets({ targetsRoot });
    expect([...discovered.keys()]).toEqual(["evm", "my-custom", "py-alt", "rust", "rust-alt", "spec-kit"]);

    const customCmd = parseArgs(["app", "--target", "my-custom"], CWD, VERSION, { targetsRoot });
    expect(customCmd.kind).toBe("create");
    if (customCmd.kind === "create") {
      expect(customCmd.target).toEqual({
        kind: "directory",
        name: "my-custom",
        dir: path.join(targetsRoot, "my-custom"),
      });
      expect(customCmd.explicitVibestackVersion).toBeUndefined();
    }

    const overrideCmd = parseArgs(["app", "--target", "rust"], CWD, VERSION, { targetsRoot });
    expect(overrideCmd.kind).toBe("create");
    if (overrideCmd.kind === "create") {
      expect(overrideCmd.target).toEqual({
        kind: "directory",
        name: "rust",
        dir: path.join(targetsRoot, "rust"),
      });
    }

    const builtinFallback = parseArgs(["app", "--target", "python"], CWD, VERSION, { targetsRoot });
    expect(builtinFallback.kind).toBe("create");
    if (builtinFallback.kind === "create") {
      expect(builtinFallback.target).toEqual({ kind: "builtin", name: "python" });
    }

    const externalPrecedence = parseArgs(["app", "--target", "npm:@vibestack/my-custom"], CWD, VERSION, { targetsRoot });
    expect(externalPrecedence.kind).toBe("create");
    if (externalPrecedence.kind === "create") {
      expect(externalPrecedence.target).toEqual({ kind: "external", specifier: "@vibestack/my-custom" });
    }

    const comboErr = parseArgs(["app", "--target", "my-custom", "--example", "order"], CWD, VERSION, { targetsRoot });
    expect(comboErr).toEqual({
      kind: "error",
      message: "--example cannot be combined with --target, --lang, --runtime, --with, or --without.",
    });

    const unknownErr = parseArgs(["app", "--target", "does-not-exist"], CWD, VERSION, { targetsRoot });
    expect(unknownErr.kind).toBe("error");
    if (unknownErr.kind === "error") {
      expect(unknownErr.message).toContain("my-custom");
      expect(unknownErr.message).toContain("standard");
      expect(unknownErr.message).toContain("everything-dev");
    }
  }));

  test("tracks explicitVibestackVersion separately and accepts --example everything-dev, python-llm, and rust-game", () => {
    for (const example of ["order", "dashboard", "fullstack", "assistant", "everything-dev", "python-llm", "rust-game"] as const) {
      const implicit = parseArgs(["app", "--example", example], CWD, VERSION);
      expect(implicit.kind).toBe("create");
      if (implicit.kind === "create") {
        expect(implicit.source).toEqual({ kind: "example", name: example });
        expect(implicit.explicitVibestackVersion).toBeUndefined();
        expect(implicit.vibestackVersion).toContain(`vibestack-${VERSION}.tgz`);
      }
    }

    for (const raw of ["0.9.0", "0.4.4", "v0.4.4", "0.4.4-rc.1", "v0.4.4-preview-2.1"]) {
      const version = raw.replace(/^v/, "");
      const expected = `https://github.com/lalalune/vibestack/releases/download/v${version}/vibestack-${version}.tgz`;
      expect(parseArgs(["app", "--vibestack-version", raw], CWD, VERSION))
        .toMatchObject({ kind: "create", explicitVibestackVersion: expected, vibestackVersion: expected });
    }
  });

  test("keeps explicit registry specs, URLs, latest and existing local paths distinct from release tags", () => withTempDir((cwd) => {
    const select = (value: string) => parseArgs(["app", `--vibestack-version=${value}`], cwd, VERSION);
    for (const value of ["^0.4.4", "vibestack@0.4.4", "npm:@acme/tool@0.4.4", "https://example.org/v0.4.4/tool.tgz"]) {
      expect(select(value)).toMatchObject({ kind: "create", explicitVibestackVersion: value, vibestackVersion: value });
    }
    expect(select("latest")).toMatchObject({ vibestackVersion: "https://github.com/lalalune/vibestack/releases/latest/download/vibestack.tgz" });
    fs.mkdirSync(path.join(cwd, "v0.4.4"));
    expect(select("v0.4.4")).toMatchObject({ vibestackVersion: `file:${path.join(cwd, "v0.4.4")}` });
  }));
});
