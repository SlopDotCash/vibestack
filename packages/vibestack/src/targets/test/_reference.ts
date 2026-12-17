import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { BigNumber } from "bignumber.js";
import type { Model } from "../../gen.ts";
import { emitDafnyDefinitions } from "../../gen/dafny.ts";
import { splice } from "../../prove.ts";
import { exec, findDafny } from "../../run.ts";
import { tsApi } from "../../util.ts";

export async function buildMachine(
  root: string, models: Map<string, Model>, main: string, change?: (source: string) => string,
): Promise<Record<string, unknown>> {
  const ts = tsApi();
  fs.writeFileSync(path.join(root, "package.json"), '{"type":"module"}');
  fs.copyFileSync(path.join(import.meta.dirname, "../../machine.ts"), path.join(root, "_machine.ts"));
  for (const [name, model] of models) {
    const source = change && main === name ? change(model.ts) : model.ts;
    fs.writeFileSync(path.join(root, name + ".ts"), source);
  }
  const program = ts.createProgram([path.join(root, main + ".ts")], {
    target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
    rewriteRelativeImportExtensions: true, strict: true, skipLibCheck: true, types: [], noEmitOnError: true,
  });
  const result = program.emit();
  const diagnostics = result.diagnostics;
  if (diagnostics.length) throw new Error("TypeScript typecheck failed\n" + diagnostics.slice(0, 5).map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n")).join("\n"));
  assert.ok(!result.emitSkipped, "TypeScript emit failed");
  return await import(pathToFileURL(path.join(root, main + ".js")).href) as Record<string, unknown>;
}

const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const sets = new Set(["tags", "members", "setUnion", "setIntersect", "setExclude", "setFiltered", "setEmpty"]);
const scalars = ["Red", "Green", "Blue"];
const priorities = ["Low", "Medium", "High"];
const attachments = ["Empty", "Token", "Bundle"];
const shapes = ["Circle", "Rect", "Point"];
const variants = ["FInt", "FBool", "FList", "FSet", "FMap"];

function ordered(items: unknown[]) {
  const values = items.map((v) => JSON.stringify(v));
  assert.equal(new Set(values).size, values.length, "duplicate set member");
  return items.toSorted((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b), "en"));
}

function keyed(entries: unknown[], decode: (k: unknown) => unknown, item: (value: unknown) => unknown) {
  const pairs = entries.map((pair): [string, unknown] => {
    assert.ok(Array.isArray(pair) && pair.length === 2);
    const key = decode(pair[0]);
    assert.equal(typeof key, "string");
    return [key as string, item(pair[1])];
  });
  const out = Object.fromEntries(pairs);
  assert.equal(Object.keys(out).length, pairs.length, "duplicate map key");
  return out;
}

function integer(n: string, wide: boolean): number | string {
  assert.match(n, /^(0|-?[1-9]\d*)$/);
  if (wide) return n;
  const value = Number(n);
  assert.ok(Number.isSafeInteger(value), "unsafe integer on narrow reference wire");
  return value;
}

export function referenceValue(source: "quint" | "dafny" | "machine", data: unknown): unknown {
  const visit = (v: unknown, field = "", parent = ""): unknown => {
    const wide = parent === "nums" && field !== "" && !field.startsWith("safe") || /^(?:[iu](?:64|128|256)Val|wei)$/.test(field) || parent === "balances" || parent === "amounts";
    const mapValue = (x: unknown) => visit(x, "", field);
    if (typeof v === "boolean" || typeof v === "string") return v;
    if (typeof v === "bigint" || typeof v === "number") {
      assert.equal(source, "machine");
      assert.equal(typeof v, wide ? "bigint" : "number");
      return integer(String(v), wide);
    }
    if (source === "dafny" && BigNumber.isBigNumber(v)) return integer(v.toFixed(), wide);
    if (Array.isArray(v)) {
      const text = (k: unknown) => {
        assert.ok(Array.isArray(k));
        return String.fromCodePoint(...k.map((c: unknown) => {
          assert.ok(record(c) && typeof c.value === "number");
          return c.value;
        }));
      };
      if (source === "dafny" && v.constructor.name === "Map") return keyed(v, text, mapValue);
      if (source === "dafny" && (parent === "tags" || field === "owner" || field === "label")) return text(v);
      const items = Array.from(v, (x: unknown) => visit(x, "", field));
      return sets.has(field) || field === "nums" || field === "FSet" ? ordered(items) : items;
    }
    assert.ok(record(v), "unsupported reference value");
    if (source === "quint") {
      if (typeof v["#bigint"] === "string") return integer(v["#bigint"], wide);
      if (Array.isArray(v["#map"])) return keyed(v["#map"], (k) => k, mapValue);
      if (Array.isArray(v["#set"])) return ordered(v["#set"].map((x: unknown) => visit(x)));
      if (typeof v.tag === "string" && "value" in v) {
        if (scalars.includes(v.tag) || priorities.includes(v.tag)) return v.tag;
        const payload = v.value;
        if (v.tag === "Point" || v.tag === "Empty") return { tag: v.tag };
        assert.ok(record(payload));
        return { tag: v.tag, ...fields(payload, v.tag) };
      }
    }
    if (source === "dafny" && typeof v.$tag === "number") {
      const type = v.constructor.name;
      if (type === "wire__Priority") return priorities[v.$tag];
      if (type === "wire__Attachment") return { tag: attachments[v.$tag], ...fields(v, field) };
      if (type === "corner__Color") return scalars[v.$tag];
      if (type === "corner__Shape") return { tag: shapes[v.$tag], ...fields(v, field) };
      if (type === "fuzz__FuzzVal") {
        const tag = variants[v.$tag];
        assert.ok(tag && v["is_" + tag] === true, "unsupported compiled constructor");
        return { tag, v: visit(v["v__" + tag], tag) };
      }
    }
    return fields(v, typeof v.tag === "string" ? v.tag : field);
  };
  const fields = (obj: Record<string, unknown>, parent: string): Record<string, unknown> =>
    Object.fromEntries(Object.entries(obj).filter(([key]) => source !== "dafny" || key !== "$tag")
      .map(([raw, val]) => {
        const key = source === "dafny" && raw === "label__" ? "label" : raw;
        return [key, visit(val, key === "v" && variants.includes(parent) ? parent : key, parent)];
      }));
  return visit(data);
}

const requireHere = createRequire(import.meta.url);
export async function compileReference(root: string, models: Map<string, Model>, main: "corner" | "fuzz" | "empty" | "emptySet" | "account" | "wire") {
  const executable = findDafny();
  assert.ok(executable, "Dafny 4.11.0 is required for differential checks");
  const version = await exec(executable, ["--version"], root);
  assert.equal(version.status, 0);
  assert.match(version.stdout.trim(), /^4\.11\.0(?:\+[a-f0-9]{40})?$/);
  const { dfy, prelude } = emitDafnyDefinitions([...models.values()]);
  const source = splice(dfy, { axioms: [] }, "Reference.dfy", prelude).dfy;
  assert.doesNotMatch(source, /\{:(?:axiom|extern|verify\s+false)\b|\bassume\b/, "compiled oracle requires closed definitions");
  fs.writeFileSync(path.join(root, "Reference.dfy"), source);
  const deps = path.join(root, "node_modules");
  fs.mkdirSync(deps, { recursive: true });
  const bignumber = path.dirname(requireHere.resolve("bignumber.js"));
  assert.equal((JSON.parse(fs.readFileSync(path.join(bignumber, "package.json"), "utf8")) as { version: string }).version, "9.3.1");
  fs.symlinkSync(bignumber, path.join(deps, "bignumber.js"), "junction");
  const built = await exec(executable, ["build", "--target:js", "--output=Reference", "--cores:2", "--unicode-char:true", "--optimize-erasable-datatype-wrapper:false", "--show-snippets:false", "Reference.dfy"], root);
  const output = built.stdout + built.stderr;
  const summary = /verifier finished with (\d+) verified, 0 errors/.exec(output);
  if (!summary || built.stopped) throw new Error("Dafny verification failed\n" + (built.stopped ?? output.slice(0, 2000)));
  if (built.status !== 0) throw new Error("Dafny JS compilation failed\n" + output.slice(0, 2000));
  const js = fs.readFileSync(path.join(root, "Reference.js"), "utf8");
  const entry = path.join(root, "reference.cjs");
  const getter = main + (main === "account" || main === "wire" ? "__observations" : "__initial");
  fs.writeFileSync(entry, js + "\nmodule.exports = { read: () => _module.__default." + getter + " };\n");
  const api = requireHere(entry) as { read(): unknown };
  const value = api.read();
  assert.ok(record(value), "compiled Dafny export returned no state");
  return { verified: Number(summary[1]), value: referenceValue("dafny", value) };
}
