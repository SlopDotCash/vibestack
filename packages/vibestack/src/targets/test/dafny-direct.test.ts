import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { BigNumber } from "bignumber.js";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Memory } from "../../cache.ts";
import { compareSpecs, comparisonVerdict } from "../../compare.ts";
import type { Model } from "../../gen.ts";
import { emitDafnyBundle, emitDafnyModule, escapeDafny } from "../../gen/dafny.ts";
import { resolvedContracts } from "../../lsc-worker.ts";
import { mutateSpec } from "../../mutate.ts";
import { located, readSpecs } from "../../parse.ts";
import { absoluteEntries } from "../../path-entries.ts";
import { check } from "../../pipeline.ts";
import { moved, pendingContracts, reviewedLock } from "../../review.ts";
import { findDafny } from "../../run.ts";
import { fileDigest, readSrc } from "../../util.ts";
import { createBatchAuditor, LIB_FILE, prove, referencedImports } from "../../prove.ts";
import { checkVerifiedSource, generated, proofUnits, typecheckAll } from "../../units.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../../../..");
const LIB_TEXT = fs.readFileSync(LIB_FILE, "utf8");
const SUITE_CACHE = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-dafny-suite-"));
const SHARED_MEMORY: Memory = { root: SUITE_CACHE, fresh: false, used: new Set() };
const BATCH_AUDITOR = createBatchAuditor();

beforeAll(() => {
  vi.stubEnv("PATH", absoluteEntries(process.env.PATH));
});

afterAll(() => {
  vi.unstubAllEnvs();
  fs.rmSync(SUITE_CACHE, { recursive: true, force: true });
});

async function buildProjectModels(projectDir: string): Promise<{ memory: Memory; models: Map<string, Model> }> {
  const specs = readSpecs(projectDir);
  const runRoot = fs.mkdtempSync(path.join(SUITE_CACHE, "run-"));
  const staged = new Map<string, string>();
  const irs = typecheckAll(SHARED_MEMORY, specs, runRoot, staged);
  const models = new Map<string, Model>();
  for (const s of specs) {
    const ir = await irs.get(s.name)!;
    generated(runRoot, s, ir, models, staged);
  }
  return { memory: SHARED_MEMORY, models };
}

async function proveProjectSpecs(projectDir: string, unitNames: readonly string[]) {
  const { memory, models } = await buildProjectModels(projectDir);
  const units = proofUnits(projectDir, [...models.values()], []);
  const entries = await Promise.all(unitNames.map(async (unitName) => {
    const u = units.find((x) => x.unit === unitName);
    expect(u, `unit ${unitName} should exist`).toBeDefined();
    expect(u!.backend).toBe("direct-dafny");
    const pf = located(projectDir, u!.proofFile);
    const proofText = fs.existsSync(pf) ? fs.readFileSync(pf, "utf8") : undefined;
    const used = referencedImports(proofText, u!.imports.lemmas);
    const res = await prove(memory, u!, {
      proof: proofText === undefined ? undefined : { file: u!.proofFile, text: proofText },
      lib: LIB_TEXT,
      axioms: used.map(({ fn }) => ({ fn })),
    }, undefined, 1, BATCH_AUDITOR);
    expect(typeof res === "object" && "errors" in res).toBe(true);
    return [
      unitName,
      typeof res === "object" && "errors" in res
        ? { total: res.total, unproved: res.unproved, errors: res.errors, backend: u!.backend, dfy: res.dfy }
        : undefined,
    ] as const;
  }));
  const results = new Map<string, { total: number; unproved: string[]; errors: string[]; backend?: string; dfy: string }>();
  for (const [unitName, value] of entries) {
    if (value) results.set(unitName, value);
  }
  return results;
}

describe("direct Quint IR -> Dafny 4.11 proof spine", () => {
  it("blocks reference comparisons before proving executable TypeScript and keeps value comparisons", () => {
    const verify = (expr: string, setup = "") => () => proofUnits(SUITE_CACHE, [], [{
      file: "src/pair.ts", ts: true,
      code: [
        "//@ backend dafny",
        'type Tag = "L" | "R"',
        "interface Pair { amount: number; tag: Tag }",
        "function same(a: Pair, b: Pair): boolean {",
        "  //@ requires a.amount === b.amount && a.tag === b.tag",
        "  //@ ensures \\result",
        setup + "  return " + expr + ";",
        "}",
      ].join("\n"),
    }]);
    const a = { amount: 3, tag: "L" };
    expect([a].includes({ ...a })).toBe(false);
    for (const expr of [
      "a === b", "a !== b", "a == b", "[a].includes(b)", "[a].indexOf(b) === 0", "new Set([a, b]).size === 1",
      "([a].includes)(b)", "([a].indexOf!)(b) === 0", '[a]["includes"](b)', "[a].lastIndexOf(b) === 0",
      "new (Set)([a, b]).size === 1", "new (Map)([[a, 1]]).size === 1",
      "new Set<Pair>([a]).has(b)", "new Map<Pair, number>([[a, 1]]).get(b) === 1", "(a as unknown as number) === (b as unknown as number)",
    ]) expect(verify(expr), expr).toThrow(/src\/pair.ts:7: .*reference equality/);
    expect(verify("x === y", "const u: any = a; const v: any = b; const x: number = u; const y: number = v;")).toThrow(/reference equality/);
    expect(verify("x === y", "const x: number = a, y: number = b;")).toThrow(/not assignable to type 'number'/);
    expect(verify("x === y", "// @ts-ignore\nconst x: number = a, y: number = b;")).toThrow(/suppressed TypeScript/);
    const label = 'const label = `x${a.amount}`;';
    for (const directive of ["// @ts-ignore", "/*\n * @ts-expect-error */", "/* @ts-ignore */"]) {
      expect(verify("x === y", label + "\n" + directive + "\nconst x: number = a, y: number = b;")).toThrow(/suppressed TypeScript/);
    }
    expect(verify("x === y", label + " // @ts-ignore\nconst x: number = a, y: number = b;")).toThrow(/suppressed TypeScript/);
    expect(verify("x === y", label + " /* @ts-ignore */ const x: number = a, y: number = b;")).toThrow(/suppressed TypeScript/);
    expect(verify("a.amount === b.amount", label + 'const text = "// @ts-ignore"; const pattern = /@ts-expect-error/; /* mention @ts-nocheck */')).not.toThrow();
    expect(verify("([a.amount].includes)(b.amount) && ([a.tag].includes)(b.tag)")).not.toThrow();
    expect(verify("((x, y) => x === y)(a as unknown as number, b as unknown as number)")).toThrow(/reference equality/);
    expect(verify("a.amount === b.amount && a.tag === b.tag && [a.tag].includes(b.tag) && new Set([a.amount]).has(b.amount)")).not.toThrow();
  }, 30_000);

  it("renders imported obligations once, only when requested, with the same names used for proofs", async () => {
    const { models } = await buildProjectModels(path.join(REPO_ROOT, "examples/fullstack"));
    const todo = models.get("todo")!;
    const client = models.get("client")!;
    const system = models.get("system")!;
    const server = models.get("server")!;
    let reads = 0;
    const steps = client.ir.roles.steps.map((step) => ({ ...step, get via() { reads++; return step.via; } }));
    const dependency = { ...client, ir: { ...client.ir, roles: { ...client.ir.roles, steps } } };
    const bundle = emitDafnyBundle([todo, dependency, server], system);
    const expected = emitDafnyBundle([todo, client, server], system);
    expect(bundle.dfy).toEqual(expected.dfy);
    expect(bundle.dfy).not.toContain("client_step_ensures");
    expect(bundle.prelude).toEqual(expected.prelude);
    expect(reads).toBe(0);
    const obligations = bundle.importedDfy;
    const demand = reads;
    expect(demand).toBeGreaterThan(0);
    expect(obligations).toContain("client_step_ensures");
    expect(obligations).toEqual(expected.importedDfy);
    expect(bundle.importedDfy).toBe(obligations);
    expect(reads).toBe(demand);
    const standalone = emitDafnyBundle([], todo);
    expect(standalone.importedDfy).toBe("");
    expect(standalone.dfy).toBe(emitDafnyModule(todo.ir));
  });

  it("escapes Dafny keywords and leading underscores identically to LemmaScript", () => {
    expect(escapeDafny("by")).toBe("by_");
    expect(escapeDafny("seq")).toBe("seq_");
    expect(escapeDafny("map")).toBe("map_");
    expect(escapeDafny("refines")).toBe("refines_");
    expect(escapeDafny("_tmp")).toBe("i_tmp");
    expect(escapeDafny("order")).toBe("order");
  });

  it("checks authored strings as JavaScript UTF-16 code units in the proof and its retries", async () => {
    const root = fs.mkdtempSync(path.join(SUITE_CACHE, "strings-"));
    const checkString = async (body: string) => {
      const code = [
        "//@ backend dafny",
        "export function text(): boolean {",
        "  //@ ensures \\result",
        "  //@ ensures \\result === true",
        "  return " + body + ";",
        "}",
      ].join("\n");
      const [unit] = proofUnits(root, [], [{ file: "src/text.ts", ts: true, code }]);
      const result = await prove({ ...SHARED_MEMORY, root }, unit, { lib: LIB_TEXT, axioms: [] }, undefined, 1);
      if (typeof result !== "object") throw new Error("abandoned string proof");
      return result;
    };
    const text = "𐀀";
    expect([text.length, text.charCodeAt(0), text.charCodeAt(1)]).toEqual([2, 55296, 56320]);
    const valid = await checkString('"𐀀".length === 2 && "𐀀".charCodeAt(0) === 55296 && "𐀀"[1] === String.fromCharCode(56320)');
    expect(valid).toMatchObject({ total: 2, errors: [], unproved: [] });
    expect(valid.dfy).toContain("string-semantics=javascript-utf16");
    const invalid = await checkString('"𐀀".length === 1');
    expect(invalid.errors).toEqual([]);
    expect(invalid.unproved).toHaveLength(2);
    const wide = await checkString('String.fromCharCode(65536) === "𐀀"');
    expect(wide.errors.join("\n")).toContain("precondition");
  }, 120_000);

  it("requires safe intermediate numbers only on executed paths and preserves exact bigint arithmetic", async () => {
    const dir = fs.mkdtempSync(path.join(SUITE_CACHE, "precision-"));
    const unit = (body: string) => proofUnits(dir, [], [{
      file: "src/limits.ts", ts: true,
      code: [
        "//@ backend dafny",
        "type Count = number",
        "export function roundTrip(x: Count): Count {",
        "  //@ requires x === 2",
        "  //@ ensures \\result === x",
        "  return " + body + ";",
        "}",
        "export function wide(x: bigint): bigint {",
        "  //@ ensures \\result === x",
        "  return x + 9007199254740991n - 9007199254740991n;",
        "}",
      ].join("\n"),
    }])[0];
    const proofOf = async (body: string) => {
      const proof = await prove({ ...SHARED_MEMORY, root: dir }, unit(body), { lib: LIB_TEXT, axioms: [] }, undefined, 1);
      if (typeof proof !== "object" || !("errors" in proof)) throw new Error("abandoned range proof");
      return proof;
    };
    const x = 2;
    expect(x + 9007199254740991 - 9007199254740991).toBe(1);
    const unsafe = await proofOf("x + 9007199254740991 - 9007199254740991");
    expect(unsafe.errors.join("\n")).toContain("src/limits.ts:6:12:");
    expect(unsafe.errors.join("\n")).toContain("safe integer");
    const safe = await proofOf("x === 2 || x + 9007199254740991 === 0 ? x * 2 - x : 0");
    expect(safe).toMatchObject({ total: 2, errors: [], unproved: [] });
    for (const expr of ["x / 1", "x % 3", "x << 0", "Number(9007199254740993n)"])
      expect(() => unit(expr).meaning).toThrow(/src\/limits.ts:6:.*unsupported verified arithmetic/);
    expect(() => unit("x + 1.0000000000000001 - 1").meaning).toThrow("expected an exact safe integer at src/limits.ts:6");
    expect(() => unit("(x as unknown as bigint) + 1n").meaning).toThrow(/reference equality|unsupported verified arithmetic/);
  }, 120_000);

  it("proves TypeScript bigint contracts and rejects invalid bodies and unproved clauses", async () => {
    const root = fs.mkdtempSync(path.join(SUITE_CACHE, "bigint-contracts-"));
    fs.mkdirSync(path.join(root, "spec"));
    fs.mkdirSync(path.join(root, "src"));
    fs.writeFileSync(path.join(root, "spec/index.md"), "# Arithmetic\n");
    fs.writeFileSync(path.join(root, "vibestack.json"), JSON.stringify({ defaults: { lang: "ts" }, signOff: true }));
    const file = path.join(root, "src/limits.ts");
    const source = String.raw`//@ pure
export function clamp(x: bigint, lo: bigint, hi: bigint): bigint {
  //@ requires lo <= hi
  //@ ensures lo <= \result && \result <= hi
  return x < lo ? lo : x > hi ? hi : x;
}
//@ pure
export function positive(x: bigint): boolean {
  //@ ensures \result === (x > 0n)
  return !(x <= 0n);
}
//@ pure
export function residue(x: bigint, y: bigint): bigint {
  //@ requires y !== 0n
  //@ ensures x === x / y * y + \result
  return x % y;
}
//@ pure
export function quotient(x: bigint, y: bigint): bigint {
  //@ requires y !== 0n
  //@ ensures x === \result * y + x % y
  //@ ensures y !== 1n || \result === x
  return x / y;
}
//@ pure
export function bounded(): bigint {
  //@ ensures \result >= 0n
  return clamp(1n, 0n, 2n);
}
`;
    const write = (code: string) => {
      fs.writeFileSync(file, code);
      fileDigest(file);
    };
    write(source);
    const run = () => check(root, "frozen", undefined, "normal", { only: ["proof"] });
    const valid = await run();
    expect(valid.ok, JSON.stringify(valid.results)).toBe(true);
    expect(valid.results.some((r) => r.stage === "proof" && r.summary.includes("all 7 obligations proved"))).toBe(true);

    const requireHere = createRequire(import.meta.url);
    fs.mkdirSync(path.join(root, "node_modules"));
    fs.symlinkSync(path.dirname(requireHere.resolve("bignumber.js")), path.join(root, "node_modules/bignumber.js"), "junction");
    const dfy = path.join(root, "gen/proof/src-limits/src-limits.dfy");
    const output = execFileSync(findDafny()!, ["build", "--target:js", "--cores:2", "--output=Verified", dfy], { cwd: root, encoding: "utf8" });
    expect(output).toMatch(/verifier finished with [1-9]\d* verified, 0 errors/);
    const js = fs.readFileSync(path.join(root, "Verified.js"), "utf8");
    const compiled = path.join(root, "verified-limits.cjs");
    fs.writeFileSync(compiled, js + "\nmodule.exports = _module.__default;\n");
    type Limits<T> = {
      clamp(x: T, lo: T, hi: T): T;
      positive(x: T): boolean;
      residue(x: T, y: T): T;
      quotient(x: T, y: T): T;
    };
    const limits = requireHere(file) as Limits<bigint>;
    const proof = requireHere(compiled) as Limits<BigNumber>;
    const values = [-(2n ** 80n), ...Array.from({ length: 25 }, (_, i) => BigInt(i - 12)), 2n ** 80n]
      .map((n) => [n, new BigNumber(n.toString())] as const);
    for (const [x, a] of values) {
      expect(proof.positive(a)).toBe(limits.positive(x));
      for (const [y, b] of values) {
        if (y) {
          expect(proof.quotient(a, b).toFixed()).toBe(limits.quotient(x, y).toString());
          expect(proof.residue(a, b).toFixed()).toBe(limits.residue(x, y).toString());
        }
        for (const [z, c] of values) if (y <= z) expect(proof.clamp(a, b, c).toFixed()).toBe(limits.clamp(x, y, z).toString());
      }
    }
    const pending = pendingContracts(root);
    expect(moved(pending).join("\n")).toContain("its //@ lines");
    expect(pending[0]?.lines).toContain(String.raw`residue: //@ ensures x === x / y * y + \result`);
    const original = readSrc(root);
    const lock = reviewedLock(root, [], original, { version: 1, specs: {}, contracts: {}, unproved: {} });
    write(source.replaceAll("  //@", "    //@"));
    expect(pendingContracts(root, readSrc(root), lock)).toEqual([]);
    write(source.replace("return !(x <= 0n);", "return x > 0n;"));
    expect(pendingContracts(root, readSrc(root), lock)).toEqual([]);
    write(source.replace("x > 0n", "x >= 0n"));
    expect(pendingContracts(root, readSrc(root), lock)[0]?.status).toBe("contract changed");
    write("export function positive(x: bigint): boolean { return x > 0n; }\n");
    expect(readSrc(root)).toEqual([]);
    expect(pendingContracts(root, readSrc(root), lock)[0]?.status).toBe("contract removed");
    for (const invalid of [
      source.replace("return !(x <= 0n);", "return x <= 0n;"),
      source.replace("x > 0n", "unknownValue > 0n"),
      source.replace("requires lo <= hi", "requires lo < lo"),
      source.replace("  //@ requires y !== 0n\n", ""),
    ]) {
      write(invalid);
      const failed = await run();
      expect(failed.ok, invalid + JSON.stringify(failed.results)).toBe(false);
      expect(failed.results.some((r) => !r.ok && r.stage === "proof")).toBe(true);
    }
    expect(fs.existsSync(path.join(root, "spec/lock.json"))).toBe(false);
  }, 180_000);

  it("locates invalid TypeScript contracts and unsupported declarations before invoking the solver", async () => {
    const valid = [
      "//@ pure",
      "export function positive(x: bigint): boolean {",
      "  //@ ensures \\result === (x > 0n)",
      "  return x > 0n;",
      "}",
    ].join("\n");
    const [original] = proofUnits(SUITE_CACHE, [], [{ file: "src/limits.ts", ts: true, code: valid }]);
    for (const line of ["//@ option string-semantics unicode-scalar", "//@ option unread-annotations off", "//@ safe-slice"]) {
      const text = line + "\n" + valid + "\n//@ ensures false\n";
      expect(() => proofUnits(SUITE_CACHE, [], [{ file: "src/limits.ts", ts: true, code: text }])).toThrow("is not allowed");
      await expect(resolvedContracts(original.unit, text)).rejects.toThrow("cannot override compiler option");
      const refused = await prove(SHARED_MEMORY, { ...original, text, meaning: text }, { lib: LIB_TEXT, axioms: [] }, undefined, 1);
      expect(refused).toMatchObject({ total: 0, errors: [expect.stringContaining("cannot override compiler option")] });
    }
    const aliases = (body: string) => resolvedContracts("src/aliases.ts", "export function size(): number { const xs = [1]; const ys = xs; " + body + " }");
    await expect(aliases("ys.push(2); return xs.length;")).rejects.toThrow(/Live-alias mutation/);
    await expect(aliases("return xs.length + ys.length;")).resolves.toBeDefined();
    await expect(aliases("ys.push(2); return ys.length;")).resolves.toBeDefined();
    const literal = (value: string) => () => proofUnits(SUITE_CACHE, [], [{
      file: "src/literal.ts", ts: true,
      code: "//@ backend dafny\nexport function label(x: number): number {\n  //@ ensures \\result >= 0\n  const text = `v${x}`;\n  return " + value + ";\n}",
    }])[0].meaning;
    for (const value of ["9007199254740993", "1.0000000000000001", "0.5"]) {
      expect(literal(value)).toThrow("expected an exact safe integer at src/literal.ts:5");
    }
    expect(literal("1_000")).not.toThrow();
    const body = (statement: string) => () => proofUnits(SUITE_CACHE, [], [{
      file: "src/writes.ts", ts: true,
      code: [
        "//@ backend dafny",
        "interface Pair { amount: number }",
        "interface Row { pair: Pair; items: number[] }",
        "function shared(a: Row, b: Row): boolean {",
        "  //@ requires b.pair.amount === 5",
        "  //@ ensures \\result",
        "  " + statement,
        "  return b.pair.amount === 5;",
        "}",
      ].join("\n"),
    }]);
    for (const action of [
      "a.pair.amount = 7;", "const copy = { ...a }; copy.pair.amount = 7;", "const { pair } = a; pair.amount = 7;",
      "const first = a, second = first; second.pair = b.pair;", "let xs = [1]; xs = a.items; xs.pop();",
      "const ys = [...a.items]; a.items[0] = ys[0];", "a.items['push'](3);", "const write = (p: Pair) => { p.amount = 7; }; write(a.pair);",
      "const xs = [1]; const box = { xs }; xs.push(2);", "const xs = [1]; const ys = [xs]; xs.push(2);",
      "const xs = [1]; const read = () => xs.length; xs.push(2);",
      "const xs = [1]; const id = (items: number[]) => items; const ys = id(xs); xs.push(2);",
      "const xs = new Set<number>(); const ys = (xs.add)(1); xs.add(2);",
    ]) expect(body(action), action).toThrow(/possibly shared input/);
    for (const name of ["Array", "Map", "Set"]) {
      expect(body("const " + name + " = globalThis." + name + "; const xs = new " + name + "();")).toThrow(/reference equality/);
    }
    expect(body("const xs = [1]; xs.push(2); const row = { ...a }; row.pair = b.pair;")).not.toThrow();
    expect(body("const xs = new Set<number>(); xs.add(1); const map = new Map<number, number>(); map.set(1, 2);")).not.toThrow();
    for (const action of [
      "const BigInt = (n: number) => 0n; return (BigInt)(2) === 2n;",
      "function BigInt(n: number) { return 0n; } return BigInt(2) === 2n;",
      "const Object = { fromEntries: (n: number) => 0 }; return Object.fromEntries(2) === 2;",
      'const String = { fromCharCode: (n: number) => "X" }; return String.fromCharCode(65) === "A";',
      "const undefined = 2; return undefined !== 2;",
      "return ((undefined: number) => undefined !== 2)(2);",
    ]) expect(body(action), action).toThrow(/src\/writes.ts:7: .*cannot shadow the built-in/);
    expect(body("const row = { BigInt: 2 }; return BigInt(row.BigInt) === 2n;")).not.toThrow();
    const verify = (code: string) => () => checkVerifiedSource("src/limits.ts", code);
    expect(verify(valid)).not.toThrow();
    expect(verify(valid.replace("x: bigint", "\n    x: bigint,\n"))).not.toThrow();
    for (const [code, line, detail] of [
      [valid.replace("export function", "export async function"), 2, "async"],
      [valid.replace("x: bigint", "ProofLib: bigint"), 2, "Dafny library"],
      [valid.replace("  //@", "  /* //@").replace("0n)", "0n) */"), 3, "not an annotation"],
      [valid.replace("return x > 0n;", 'return require("./helper")(x);'), 4, "require()"],
      [valid.replace("return x > 0n;", 'return import("./helper");'), 4, "import()"],
      [valid + "\nlet count = 0;", 6, "const declarations"],
      [valid + '\nimport { f as renamed } from "./helper";', 6, "may not rename"],
      [valid + '\nimport * as ns from "./helper";', 6, "only by name"],
    ] as const) {
      expect(verify(code)).toThrow(new RegExp("src/limits.ts:" + line + ":"));
      expect(verify(code)).toThrow(detail);
    }
  });

  it.concurrent("verifies existing repo .proof.dfy specs (std/net, template echo & app) with zero edits and zero lsc calls", async () => {
    const templateDir = path.join(REPO_ROOT, "template");
    const res = await proveProjectSpecs(templateDir, ["net.ts", "app__echo.ts", "app__tally.ts", "app.ts"]);
    for (const [name, proof] of res) {
      expect(proof.errors, `${name} errors`).toEqual([]);
      expect(proof.unproved, `${name} unproved`).toEqual([]);
      expect(proof.total, `${name} total obligations`).toBeGreaterThan(0);
    }
  }, 180_000);

  it.concurrent("verifies examples/fullstack server.proof.dfy (imports, seq_ escaping, ProofLib.Filter) directly", async () => {
    const fullstackDir = path.join(REPO_ROOT, "examples", "fullstack");
    const res = await proveProjectSpecs(fullstackDir, ["server.ts"]);
    const server = res.get("server.ts")!;
    expect(server.errors).toEqual([]);
    expect(server.unproved).toEqual([]);
    expect(server.total).toBeGreaterThan(0);
    expect(server.dfy).toContain("seq_: int");
  }, 180_000);

  it.concurrent("proves std/num.md U256/I256 constants and monotonicity laws natively as Dafny int", async () => {
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-num-proof-"));
    try {
      const specDir = path.join(scratch, "spec");
      fs.mkdirSync(specDir, { recursive: true });
      fs.writeFileSync(path.join(specDir, "vault.md"), [
        "# Vault",
        "",
        "## Balance",
        "",
        "### Deposit within U256",
        "",
        "```quint",
        'import num.* from "./num"',
        "type Vault = { balance: U256 }",
        "pure val initial: Vault = { balance: 0 }",
        "pure def canDeposit(v: Vault, amount: U256): bool = isU256(amount) and v.balance + amount <= MAX_U256",
        "pure def deposit(v: Vault, amount: U256): Vault = { balance: v.balance + amount }",
        "pure def alwaysValidU256(v: Vault): bool = isU256(v.balance)",
        "```",
        "",
      ].join("\n"));

      const { memory, models } = await buildProjectModels(scratch);
      const units = proofUnits(scratch, [...models.values()], []);
      await Promise.all(["num.ts", "vault.ts"].map(async (name) => {
        const u = units.find((x) => x.unit === name)!;
        expect(u.backend).toBe("direct-dafny");
        const res = await prove(memory, u, { lib: LIB_TEXT, axioms: [] }, undefined, 1, BATCH_AUDITOR);
        expect(typeof res === "object" && "errors" in res).toBe(true);
        if (typeof res === "object" && "errors" in res) {
          expect(res.errors, `${name} errors`).toEqual([]);
          expect(res.unproved, `${name} unproved`).toEqual([]);
          expect(res.total).toBeGreaterThan(0);
        }
      }));
    } finally {
      fs.rmSync(scratch, { recursive: true, force: true });
    }
  }, 180_000);

  it.concurrent("rejects assume and {:axiom} in .proof.dfy and keeps src/ //@ units on lemmascript backend", async () => {
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-reject-axiom-"));
    try {
      const specDir = path.join(scratch, "spec");
      fs.mkdirSync(specDir, { recursive: true });
      fs.writeFileSync(path.join(specDir, "counter.md"), [
        "# Counter",
        "",
        "## Counting",
        "",
        "### Never negative",
        "",
        "```quint",
        "type Counter = { n: int }",
        "pure val initial: Counter = { n: 0 }",
        "pure def inc(c: Counter): Counter = { n: c.n + 1 }",
        "pure def alwaysNonNeg(c: Counter): bool = c.n >= 0",
        "```",
        "",
      ].join("\n"));

      const { memory, models } = await buildProjectModels(scratch);
      const srcUnits = proofUnits(scratch, [...models.values()], [{
        file: "src/helper.ts",
        code: "//@ pure\nexport function add1(x: number): number { return x + 1; }\n",
        ts: true,
      }]);
      expect(srcUnits.find((u) => u.unit === "counter.ts")?.backend).toBe("direct-dafny");
      expect(srcUnits.find((u) => u.unit === "src-helper.ts")?.backend).toBe("lemmascript");

      const counterUnit = srcUnits.find((u) => u.unit === "counter.ts")!;
      await Promise.all([
        "lemma inc_ensures(c: Counter)\n  ensures (inv(c) ==> alwaysNonNeg(inc(c)))\n{\n  assume false;\n}\n",
        "lemma {:axiom} Cheat()\n  ensures false\n{\n}\n",
      ].map(async (badProof) => {
        const subMemory: Memory = { root: fs.mkdtempSync(path.join(memory.root, "bad-")), fresh: false, used: new Set() };
        const res = await prove(subMemory, counterUnit, {
          proof: { file: "spec/counter.proof.dfy", text: badProof },
          lib: LIB_TEXT,
          axioms: [],
        }, undefined, 1, BATCH_AUDITOR);
        expect(typeof res === "object" && "errors" in res).toBe(true);
        if (typeof res === "object" && "errors" in res) {
          expect(res.errors.length).toBeGreaterThan(0);
        }
      }));
    } finally {
      fs.rmSync(scratch, { recursive: true, force: true });
    }
  }, 180_000);

  it.concurrent("proves a 2-step concrete refinement using refinesAction<Alias> in Dafny", async () => {
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-refines-action-"));
    try {
      const specDir = path.join(scratch, "spec");
      fs.mkdirSync(specDir, { recursive: true });
      fs.writeFileSync(path.join(specDir, "lamp.md"), [
        "# Lamp",
        "",
        "## States",
        "",
        "### Toggle lamp",
        "",
        "```quint",
        "type Lamp = { on: bool, flips: int }",
        "pure val initial: Lamp = { on: false, flips: 0 }",
        "pure def toggle(l: Lamp): Lamp = { on: not(l.on), flips: l.flips + 1 }",
        "pure def alwaysNonNeg(l: Lamp): bool = l.flips >= 0",
        "```",
        "",
      ].join("\n"));
      fs.writeFileSync(path.join(specDir, "switch.md"), [
        "# Two-Step Switch",
        "",
        "## Refinement",
        "",
        "### Arm (stutter) then fire (maps to L::toggle)",
        "",
        "```quint",
        'import lamp as L from "./lamp"',
        "type Switch = { armed: bool, lit: bool, presses: int }",
        "pure val initial: Switch = { armed: false, lit: false, presses: 0 }",
        "pure def canArm(s: Switch): bool = not(s.armed)",
        "pure def arm(s: Switch): Switch = { ...s, armed: true }",
        "pure def canFire(s: Switch): bool = s.armed",
        "pure def fire(s: Switch): Switch = { armed: false, lit: not(s.lit), presses: s.presses + 1 }",
        "pure def alwaysNonNeg(s: Switch): bool = s.presses >= 0",
        "pure def refinesL(s: Switch): L::Lamp = { on: s.lit, flips: s.presses }",
        'pure def refinesActionL(via: str): str = if (via == "fire") "toggle" else ""',
        "```",
        "",
      ].join("\n"));

      const { memory, models } = await buildProjectModels(scratch);
      const switchModel = models.get("switch")!;
      expect(switchModel.refines?.actionFn).toBe("refinesActionL");
      expect(switchModel.refines?.actionMap?.get("arm")).toBe("");
      expect(switchModel.refines?.actionMap?.get("fire")).toBe("toggle");
      expect(switchModel.harness).toContain("D_lamp::toggle");

      const units = proofUnits(scratch, [...models.values()], []);
      const switchUnit = units.find((u) => u.unit === "switch.ts")!;
      expect(switchUnit.dfy).toContain("lamp_toggle(refinesL(s))");
      const res = await prove(memory, switchUnit, { lib: LIB_TEXT, axioms: [] }, undefined, 1, BATCH_AUDITOR);
      expect(typeof res === "object" && "errors" in res).toBe(true);
      if (typeof res === "object" && "errors" in res) {
        expect(res.errors).toEqual([]);
        expect(res.unproved).toEqual([]);
        expect(res.total).toBeGreaterThan(0);
      }
    } finally {
      fs.rmSync(scratch, { recursive: true, force: true });
    }
  }, 180_000);

  it.concurrent("compareSpecs proves equivalence for equivalent specs and catches divergence for differing specs", async () => {
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-compare-test-"));
    try {
      const v1 = path.join(scratch, "v1.md");
      const v2Eq = path.join(scratch, "v2-eq.md");
      const v2Div = path.join(scratch, "v2-div.md");
      fs.writeFileSync(v1, [
        "# Counter V1",
        "",
        "## Ops",
        "",
        "### Increment and decrement",
        "",
        "```quint",
        "type Counter = { n: int }",
        "pure val initial: Counter = { n: 0 }",
        "pure def inc(c: Counter): Counter = { n: c.n + 1 + 1 }",
        "pure def canDec(c: Counter): bool = c.n > 0",
        "pure def dec(c: Counter): Counter = { n: c.n - 1 }",
        "pure def alwaysNonNeg(c: Counter): bool = c.n >= 0",
        "```",
        "",
      ].join("\n"));
      fs.writeFileSync(v2Eq, [
        "# Counter V2 (Equivalent)",
        "",
        "## Ops",
        "",
        "### Increment and decrement",
        "",
        "```quint",
        "type Counter = { n: int }",
        "pure val initial: Counter = { n: 0 }",
        "pure def inc(c: Counter): Counter = { n: c.n + 2 }",
        "pure def canDec(c: Counter): bool = c.n >= 1",
        "pure def dec(c: Counter): Counter = { n: c.n - 1 }",
        "pure def alwaysNonNeg(c: Counter): bool = c.n >= 0",
        "```",
        "",
      ].join("\n"));
      fs.writeFileSync(v2Div, [
        "# Counter V2 (Divergent guard)",
        "",
        "## Ops",
        "",
        "### Increment and decrement",
        "",
        "```quint",
        "type Counter = { n: int }",
        "pure val initial: Counter = { n: 0 }",
        "pure def inc(c: Counter): Counter = { n: c.n + 2 }",
        "pure def canDec(c: Counter): bool = c.n >= 0",
        "pure def dec(c: Counter): Counter = { n: c.n - 1 }",
        "pure def alwaysNonNeg(c: Counter): bool = c.n >= 0",
        "```",
        "",
      ].join("\n"));

      const [eqRes, divRes] = await Promise.all([
        compareSpecs(v1, v2Eq, { samples: 200, steps: 10 }),
        compareSpecs(v1, v2Div, { samples: 200, steps: 10 }),
      ]);
      expect(eqRes.equivalent).toBe(true);
      expect(eqRes.simulation?.ok).toBe(true);
      expect(eqRes.proof?.ok).toBe(true);

      expect(divRes.equivalent).toBe(false);
      expect(divRes.simulation?.ok).toBe(false);
      expect(divRes.proof?.ok).toBe(false);
    } finally {
      fs.rmSync(scratch, { recursive: true, force: true });
    }
  }, 180_000);

  it.concurrent("compareSpecs names both order models with the same variants and bundled endpoint kind", async () => {
    const order = path.join(REPO_ROOT, "examples/order/spec/index.md");
    const result = await compareSpecs(order, order, { samples: 6, steps: 4 });
    expect(result.inputs[0].files.map((f) => f.path)).toContain("std/kinds/endpoint.md");
    expect(result.equivalent, result.summary).toBe(true);
    expect(result.proof?.errors).toEqual([]);
    expect(result.paired).toContain("pay");
  }, 180_000);

  it.concurrent("compareSpecs pins both import graphs across nested paths, Git history and dirty files", async () => {
    const cwd = fs.realpathSync(fs.mkdtempSync(path.join(SUITE_CACHE, "snapshots-")));
    const git = (...args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
    const write = (file: string, body: string) => {
      const dest = path.join(cwd, file);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, ["# Model", "## Ops", "### Step", "```quint", body, "```", ""].join("\n"));
    };
    const root = "spec/counter.md";
    const library = "spec/catalog/prices/index.md";
    write(root, [
      'import catalog.* from "./catalog"',
      'type Counter = { n: int }',
      'pure val initial: Counter = { n: 0 }',
      'pure def inc(c: Counter): Counter = { n: c.n + price }',
      'pure def alwaysBound(c: Counter): bool = c.n >= 0',
    ].join("\n"));
    write("spec/catalog/index.md", 'import prices.* from "./prices"\npure val price = unitPrice');
    write(library, "pure val unitPrice = 5");
    git("init", "-q");
    const commit = () => {
      git("add", "spec");
      git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.org", "-c", "commit.gpgsign=false", "commit", "-qm", "fixture");
      return git("rev-parse", "HEAD");
    };
    const a = commit();
    write(library, "pure val unitPrice = 6");
    const b = commit();
    write(library, "pure val unitPrice = 5");
    const args = { cwd, samples: 2, steps: 2 };
    const [ab, ba, same] = await Promise.all([
      compareSpecs(a + ":" + root, b + ":" + root, args),
      compareSpecs(b + ":" + root, root, args),
      compareSpecs(a + ":" + root, root, args),
    ]);
    expect(ab.simulation?.ok).toBe(false);
    expect(ba.simulation?.ok).toBe(false);
    expect(ab.proof?.ok).toBe(false);
    expect(ab.inputs.map((s) => s.revision)).toEqual([a, b]);
    expect(ab.inputs.map((s) => s.digest)).toEqual(ba.inputs.map((s) => s.digest).reverse());
    expect(ab.inputs[0].files).toHaveLength(3);
    expect(same.equivalent).toBe(true);
    expect(same.inputs[0].digest).toEqual(same.inputs[1].digest);
    fs.unlinkSync(path.join(cwd, library));
    await expect(compareSpecs("HEAD:" + root, root, args)).rejects.toThrow(/unresolved import/);
    write(root, 'import prices.* from "../outside"');
    await expect(compareSpecs(root, root, args)).rejects.toThrow(/outside the spec tree/);
  }, 180_000);

  it("requires independent proof and sampling, and distinguishes missing evidence from a conflicting witness", () => {
    const simulation = { ok: true, samples: 10, steps: 20, detail: "bounded" };
    const proof = { ok: true, total: 8, errors: [], unproved: [] };
    const valid = { proof, simulation, assumptions: [] };
    expect(comparisonVerdict(valid)).toBe("proved");
    expect(comparisonVerdict({ assumptions: [] })).toBe("skipped");
    expect(comparisonVerdict({ ...valid, simulation: undefined })).toBe("skipped");
    expect(comparisonVerdict({ ...valid, proof: undefined })).toBe("sampled");
    expect(comparisonVerdict({ ...valid, assumptions: ["opaque pricing"] })).toBe("conditional");
    expect(comparisonVerdict({ ...valid, proof: { ...proof, total: 0 } })).toBe("unknown");
    expect(comparisonVerdict({ ...valid, proof: { ...proof, errors: ["solver stopped"] } })).toBe("unknown");
    expect(comparisonVerdict({ ...valid, proof: { ...proof, unproved: ["postcondition"] } })).toBe("unknown");
    const witness = [{ v1: 1, v2: 2, action: "inc", picks: {}, guardsAndOutputsAgree: true }];
    expect(comparisonVerdict({ ...valid, simulation: { ...simulation, ok: false, witness } })).toBe("conflicting");
  });

  it("compareSpecs rejects vacuous invariants, structural gaps, skipped checks and finds the first differing state", async () => {
    const directory = fs.mkdtempSync(path.join(SUITE_CACHE, "late-"));
    const file = (name: string, body: string, assertion = "n <= 20", extra = "") => {
      const target = path.join(directory, name + ".md");
      fs.writeFileSync(target, [
        "# Numbers", "", "## Count", "", "### Increment", "", "```quint",
        "pure val initial: int = 0", "pure def inc(n: int): int = " + body,
        "pure def alwaysSmall(n: int): bool = " + assertion, extra, "```", "",
      ].join("\n"));
      return target;
    };
    const left = file("left", "n + 1"), right = file("right", "if (n <= 20) n + 1 else n + 2");
    const opts = { samples: 2, steps: 20 };
    const shallow = await compareSpecs(left, right, opts);
    expect(shallow.verdict).toBe("unknown");
    expect(shallow.proof?.unproved).toHaveLength(2);
    expect(shallow.simulation?.witness).toBeUndefined();
    const deep = await compareSpecs(left, right, { ...opts, steps: 24 });
    expect(deep.verdict).toBe("witness");
    expect(deep.simulation?.witness).toHaveLength(23);
    expect(deep.simulation?.witness?.at(-1)).toMatchObject({ action: "inc", v1: { "#bigint": "22" }, v2: { "#bigint": "23" } });
    const impossible = file("impossible", "n + 1", "n < 0 and n > 0");
    expect((await compareSpecs(impossible, impossible, opts)).proof?.unproved.join(" ")).toContain("compare_initial");
    const extra = file("extra", "n + 1", "n >= 0", "pure def clear(n: int): int = 0");
    expect(await compareSpecs(left, extra, opts)).toMatchObject({ verdict: "structure", equivalent: false, onlyInB: ["clear"] });
    expect(await compareSpecs(left, right, { ...opts, prove: false, simulate: false })).toMatchObject({ verdict: "skipped", equivalent: false });
    await expect(compareSpecs(left, right, { samples: 0 })).rejects.toThrow(/positive/);
  }, 180_000);

  it("compareSpecs observes order and multiplicity even when states agree", async () => {
    const directory = fs.mkdtempSync(path.join(SUITE_CACHE, "out-"));
    const file = (name: string, list: string) => {
      const target = path.join(directory, name + ".md");
      fs.writeFileSync(target, [
        "# Queue", "", "## Count", "", "### Emit", "", "```quint",
        "type Change = { state: int, out: List[int] }",
        "pure val initial: int = 0", "pure def inc(n: int): Change = { state: n + 1, out: " + list + " }",
        "pure def alwaysNonNeg(n: int): bool = n >= 0", "```", "",
      ].join("\n"));
      return target;
    };
    const left = file("left", "List(1, 2, 2)");
    for (const right of [file("order", "List(2, 2, 1)"), file("count", "List(1, 2)")]) {
      const result = await compareSpecs(left, right, { samples: 1, steps: 2 });
      expect(result.verdict, result.summary).toBe("witness");
      expect(result.simulation?.witness?.at(-1)?.guardsAndOutputsAgree).toBe(false);
      expect(result.proof?.ok).toBe(false);
    }
  }, 180_000);

  it("keeps parallel guard mutations independent and replays the same witness serially", async () => {
    const file = path.join(SUITE_CACHE, "count.md");
    fs.writeFileSync(file, [
      "# Count", "## Limit", "### One increment", "```quint",
      "pure val initial = 0",
      "pure def canInc(n: int): bool = n >= 0 and n < 1",
      "pure def inc(n: int): int = n + 1",
      "pure def alwaysValid(n: int): bool = n <= 1",
      "```",
    ].join("\n"));
    const options = { samples: 3, steps: 4 };
    const parallel = await mutateSpec(file, { ...options, concurrency: 2 });
    expect(parallel.mutants.map((m) => [m.expr, m.status])).toEqual([["n >= 0", "survived"], ["n < 1", "killed"]]);
    const witness = parallel.mutants[1].witness;
    if (witness?.kind !== "trace") throw new Error("missing mutation witness");
    expect(witness.states.at(-1)).toMatchObject({ state: { "#bigint": "2" } });
    expect(await mutateSpec(file, { ...options, concurrency: 1 })).toEqual(parallel);
  }, 120_000);

  it("mutates each conjunct of a grouped guard, and none inside a block comment", async () => {
    const file = path.join(SUITE_CACHE, "grouped.md");
    const run = (guard: string) => {
      fs.writeFileSync(file, [
        "# Count", "## Limit", "### One increment", "```quint",
        "pure val initial = 0",
        "pure def canInc(n: int): bool = " + guard,
        "pure def inc(n: int): int = n + 1",
        "pure def alwaysValid(n: int): bool = n <= 1",
        "```",
      ].join("\n"));
      return mutateSpec(file, { samples: 3, steps: 4, checkInvariants: false });
    };
    const grouped = await run("(n >= 0 and n <= 5) and n < 1");
    expect(grouped.mutants.map((m) => [m.expr, m.status])).toEqual([
      ["n >= 0", "survived"], ["n <= 5", "survived"], ["n < 1", "killed"],
    ]);
    const commented = await run("n >= 0 /* and */ and n < 1");
    expect(commented.total).toBe(2);
    expect(commented.mutants.map((m) => m.status)).toEqual(["survived", "killed"]);
  }, 120_000);

  it("mutates the actual opaque harness and requires a settled trace before judging the guard", async () => {
    const spec = path.join(SUITE_CACHE, "slots.md");
    const run = (law: string, initial = "0") => {
      fs.writeFileSync(spec, [
        "# Slots", "## Capacity", "### Keep one slot", "```quint",
        "pure val chooseValues = Set(true)",
        "const choose: (int) => bool",
        "pure def lawChoose(i: int): bool = " + law,
        "pure val initial = " + initial,
        "pure def canInc(n: int): bool = n >= 0 and n < 1",
        "pure def inc(n: int): int = n + 1",
        "pure def alwaysValid(n: int): bool = n <= 1 and n <= 3",
        "```",
      ].join("\n"));
      return mutateSpec(spec, { samples: 4, steps: 5, concurrency: 1 });
    };
    const result = await run("choose(i)");
    expect(result.assumptions).toEqual(["sampled choose table assuming lawChoose"]);
    expect(result).toMatchObject({ total: 4, killed: 1, survived: 1, unknown: 2, invalid: 0 });
    expect(result.mutants[0]).toMatchObject({ expr: "n >= 0", status: "survived" });
    const killed = result.mutants[1];
    expect(killed).toMatchObject({ expr: "n < 1", status: "killed" });
    if (killed.witness?.kind !== "trace") throw new Error("missing trace");
    expect(killed.witness.states.at(-1)).toMatchObject({ moved: true, settled: true, last: "inc", state: { "#bigint": "2" } });
    for (const inconclusive of [await run("not(choose(i))"), await run("choose(i)", "2")]) {
      expect(inconclusive).toMatchObject({ total: 4, killed: 0, survived: 0, unknown: 4, invalid: 0 });
      expect(inconclusive.mutants.every((m) => !m.witness)).toBe(true);
    }
  }, 120_000);

  it.concurrent("mutateSpec distinguishes load-bearing (killed) vs redundant (survived) conjuncts", async () => {
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-mutate-test-"));
    try {
      const specFile = path.join(scratch, "wallet.md");
      fs.writeFileSync(specFile, [
        "# Wallet",
        "",
        "## Operations",
        "",
        "### Withdraw with one redundant conjunct",
        "",
        "```quint",
        "type Wallet = { balance: int }",
        "pure val initial: Wallet = { balance: 10 }",
        "pure val amountValues = Set(-2, 0, 3, 5, 12)",
        "pure def canWithdraw(w: Wallet, amount: int): bool = amount > 0 and w.balance >= amount and w.balance >= 0",
        "pure def withdraw(w: Wallet, amount: int): Wallet = { balance: w.balance - amount }",
        "pure def alwaysNonNeg(w: Wallet): bool = w.balance >= 0 and w.balance >= -10",
        "```",
        "",
      ].join("\n"));

      const res = await mutateSpec(specFile, { samples: 500, steps: 10 });
      const guardMutants = res.mutants.filter((m) => m.kind === "guard" && m.def === "canWithdraw");
      expect(guardMutants.length).toBe(3);
      const loadBearing = guardMutants.find((m) => m.expr.includes("w.balance >= amount"));
      expect(loadBearing?.status).toBe("killed");
      expect(loadBearing?.witness?.kind).toBe("trace");
      const redundantGuard = guardMutants.find((m) => m.expr.includes("w.balance >= 0"));
      expect(redundantGuard?.status).toBe("survived");

      const invMutants = res.mutants.filter((m) => m.kind === "invariant" && m.def === "alwaysNonNeg");
      expect(invMutants.length).toBe(2);
      expect(invMutants.find((m) => m.status === "killed")?.witness?.kind).toBe("predicate");
      expect(invMutants.find((m) => m.expr.includes("w.balance >= 0"))?.status).toBe("killed");
      expect(invMutants.find((m) => m.expr.includes("w.balance >= -10"))?.status).toBe("survived");
    } finally {
      fs.rmSync(scratch, { recursive: true, force: true });
    }
  }, 180_000);
});
