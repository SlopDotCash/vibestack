import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type * as TS from "typescript";
import { entry, recall, store } from "../cache.ts";
import { emitSolidityOwner, toSolidityCamel, toSolidityPascal } from "../gen/solidity.ts";
import type { Json } from "../gen/types.ts";
import { policyLintStageFailure } from "../lint-polyglot.ts";
import { exec } from "../run.ts";
import type { Step } from "../simulate.ts";
import type { TestProfile } from "../testing/profile.ts";
import { digest, fileDigestIfExists, pool, tsApi } from "../util.ts";
import {
  collectOwnerFiles,
  computeOwnerFingerprint,
  findBinaryIn,
  isFormatSkipped,
  probeToolVersion,
} from "./shared.ts";
import { collectTargetFastStamps, targetEnvironment } from "./stamps.ts";
import type {
  ModuleIR,
  ReplayRequest,
  StageOutcome,
  TargetBackend,
  TargetFingerprint,
  TestRequest,
  TypecheckRequest,
} from "./types.ts";

const SOLIDITY_EXTENSIONS = [".sol"] as const;
const SOLIDITY_MANIFESTS = ["foundry.toml", "remappings.txt"] as const;
const SOLIDITY_LOCKFILES = [".gitmodules"] as const;
const SOLIDITY_IGNORE_DIRS = ["out", "cache", "broadcast", "lib"] as const;
const SKIP_DIRS = new Set(["out", "cache", "broadcast", "lib", ".git", "node_modules", ".spec-cache", ".turbo"]);

export interface ForgeTestSummary {
  readonly passed: number;
  readonly failed: number;
  readonly skipped: number;
  readonly failures: readonly string[];
}

export interface WagmiSyncResult {
  readonly checked: boolean;
  readonly ok: boolean;
  readonly message?: string;
}

export interface NormalizedSolidityStep {
  readonly traceIndex: number;
  readonly stepIndex: number;
  readonly hasEvent: boolean;
  readonly eventType: string;
  readonly sender: string;
  readonly senderAddr: string;
  readonly args: Record<string, unknown>;
  readonly state: Record<string, unknown>;
}

function findForge(): string | undefined {
  return findBinaryIn("forge", [path.join(os.homedir(), ".foundry", "bin"), path.join(os.homedir(), ".local", "bin")]);
}

const isSolidityFile = (name: string): boolean =>
  name.endsWith(".sol") || name === "foundry.toml" || name === "remappings.txt" || name === ".gitmodules";

function collectSolidityFiles(dir: string): string[] {
  return collectOwnerFiles(dir, SKIP_DIRS, isSolidityFile);
}

function solidityFastStamps(root: string, ownerDir: string, clock?: { maxCtimeMs: number }): readonly [string, string][] {
  return collectTargetFastStamps("solidity", ownerDir, root, clock);
}

function solidityInputFingerprint(ownerDir: string, kind: "types" | "tests" | "driver", mode: TestProfile): string | undefined {
  const env = targetEnvironment("solidity", kind === "tests");
  return computeOwnerFingerprint(ownerDir, collectSolidityFiles(ownerDir), `solidity-v2:${env}`, kind, mode);
}

async function fingerprintSolidity(ownerDir: string): Promise<TargetFingerprint> {
  const cwd = fs.existsSync(ownerDir) ? ownerDir : process.cwd();
  const forgeVer = await probeToolVersion(findForge(), ["--version"], cwd);
  const extra: Record<string, string> = {};
  for (const manifest of [...SOLIDITY_MANIFESTS, ...SOLIDITY_LOCKFILES]) {
    const full = path.join(ownerDir, manifest);
    if (fs.existsSync(full)) extra[manifest] = fileDigestIfExists(full);
  }
  return {
    id: "solidity",
    version: forgeVer ?? "unknown",
    extra,
  };
}

function findWagmiConfigs(root: string): string[] {
  const found: string[] = [];
  const names = ["wagmi.config.ts", "wagmi.config.js", "wagmi.config.mjs"];
  const scanDir = (dir: string, depth: number) => {
    if (!fs.existsSync(dir) || depth > 2) return;
    for (const name of names) {
      const candidate = path.join(dir, name);
      if (fs.existsSync(candidate)) found.push(candidate);
    }
    if (depth === 2) return;
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!item.isDirectory() || SKIP_DIRS.has(item.name) || item.name.startsWith(".")) continue;
      scanDir(path.join(dir, item.name), depth + 1);
    }
  };
  scanDir(root, 0);
  return found;
}

function canonicalizeAbiParam(param: Record<string, unknown>): string {
  const base = String(param.type ?? "");
  const indexed = param.indexed === true ? " indexed" : "";
  if (Array.isArray(param.components) && param.components.length > 0) {
    const inner = param.components
      .filter((c): c is Record<string, unknown> => typeof c === "object" && c !== null)
      .map(canonicalizeAbiParam)
      .join(",");
    return `${base}(${inner})${indexed}`;
  }
  return `${base}${indexed}`;
}

function canonicalizeAbiEntries(abi: unknown): { key: string; entry: Record<string, unknown> }[] {
  if (!Array.isArray(abi)) return [];
  return abi
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((item) => {
      const type = String(item.type ?? "");
      const name = String(item.name ?? "");
      const inputs = Array.isArray(item.inputs)
        ? item.inputs
          .filter((inp): inp is Record<string, unknown> => typeof inp === "object" && inp !== null)
          .map(canonicalizeAbiParam)
        : [];
      const outputs = Array.isArray(item.outputs)
        ? item.outputs
          .filter((out): out is Record<string, unknown> => typeof out === "object" && out !== null)
          .map(canonicalizeAbiParam)
        : [];
      const stateMutability = typeof item.stateMutability === "string" ? item.stateMutability : type === "function" ? "nonpayable" : undefined;
      const anonymous = item.anonymous === true ? true : undefined;
      const key = `${type}:${name}(${inputs.join(",")})${outputs.length ? `->(${outputs.join(",")})` : ""}${stateMutability ? ` ${stateMutability}` : ""}${anonymous ? " anonymous" : ""}`;
      return {
        key,
        entry: {
          type,
          name,
          inputs,
          ...(outputs.length ? { outputs } : {}),
          ...(stateMutability ? { stateMutability } : {}),
          ...(anonymous === undefined ? {} : { anonymous }),
        },
      };
    })
    .sort((a, b) => a.key.localeCompare(b.key));
}

function canonicalizeAbi(abi: unknown): string {
  return JSON.stringify(canonicalizeAbiEntries(abi).map((e) => e.entry));
}

function tsExprToValue(ts: typeof TS, node: TS.Expression): unknown {
  if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node)) {
    return tsExprToValue(ts, node.expression);
  }
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isArrayLiteralExpression(node)) {
    return node.elements.map((el) => (ts.isExpression(el) ? tsExprToValue(ts, el) : undefined));
  }
  if (ts.isObjectLiteralExpression(node)) {
    const out: Record<string, unknown> = {};
    for (const prop of node.properties) {
      if (!ts.isPropertyAssignment(prop)) continue;
      let key: string | undefined;
      if (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name) || ts.isNumericLiteral(prop.name)) {
        key = prop.name.text;
      }
      if (key !== undefined) out[key] = tsExprToValue(ts, prop.initializer);
    }
    return out;
  }
  return undefined;
}

function extractAbisFromTs(source: string): unknown[][] {
  const ts = tsApi();
  const sf = ts.createSourceFile("wagmi.ts", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const found: unknown[][] = [];
  const visit = (node: TS.Node) => {
    if (ts.isVariableDeclaration(node) && node.initializer) {
      const val = tsExprToValue(ts, node.initializer);
      if (Array.isArray(val) && val.some((item) => typeof item === "object" && item !== null && "type" in item)) {
        found.push(val);
        return;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
}

function hasUserSolidityContracts(ownerDir: string): boolean {
  const srcDir = path.join(ownerDir, "src");
  if (!fs.existsSync(srcDir)) return false;
  return collectSolidityFiles(srcDir).some((abs) => {
    if (!abs.endsWith(".sol")) return false;
    const rel = path.relative(srcDir, abs).replaceAll(path.sep, "/");
    return !rel.startsWith("gen/");
  });
}

function extractWagmiOutputs(configText: string): string[] {
  const outputs: string[] = [];
  for (const match of configText.matchAll(/\bout\s*:\s*["'`]([^"'`]+)["'`]/g)) {
    const val = match[1]?.trim();
    if (val) outputs.push(val);
  }
  return outputs.length ? [...new Set(outputs)] : ["src/gen/wagmi.ts"];
}

export function checkWagmiAbiSync(root: string, ownerDir: string): WagmiSyncResult {
  const configs = findWagmiConfigs(root);
  if (!configs.length) return { checked: false, ok: true };

  const outDir = path.join(ownerDir, "out");
  if (!fs.existsSync(outDir)) {
    if (hasUserSolidityContracts(ownerDir)) {
      return {
        checked: true,
        ok: false,
        message: `Foundry ABI artifacts are missing in ${path.relative(root, outDir) || "out"}; run \`forge build --extra-output-files abi\``,
      };
    }
    return { checked: false, ok: true };
  }

  const abiFiles: { name: string; abi: unknown[] }[] = [];
  const walkOut = (dir: string) => {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, item.name);
      if (item.isDirectory()) {
        walkOut(full);
      } else if (item.isFile() && item.name.endsWith(".abi.json")) {
        try {
          const parsed = JSON.parse(fs.readFileSync(full, "utf8")) as unknown;
          if (Array.isArray(parsed)) {
            abiFiles.push({ name: item.name.replace(/\.abi\.json$/, ""), abi: parsed });
          }
        } catch {
          continue;
        }
      }
    }
  };
  walkOut(outDir);
  if (!abiFiles.length) {
    if (hasUserSolidityContracts(ownerDir)) {
      return {
        checked: true,
        ok: false,
        message: `no *.abi.json artifacts found in ${path.relative(root, outDir) || "out"}; run \`forge build --extra-output-files abi\``,
      };
    }
    return { checked: false, ok: true };
  }

  for (const configFile of configs) {
    const configDir = path.dirname(configFile);
    const configText = fs.readFileSync(configFile, "utf8");
    for (const outRel of extractWagmiOutputs(configText)) {
      const wagmiOut = path.resolve(configDir, outRel);
      if (!fs.existsSync(wagmiOut)) {
        return {
          checked: true,
          ok: false,
          message: `wagmi ABI output ${path.relative(root, wagmiOut)} is missing; run \`pnpm exec wagmi generate\``,
        };
      }
      const generatedText = fs.readFileSync(wagmiOut, "utf8");
      const extractedAbis = extractAbisFromTs(generatedText);
      const canonicalGeneratedAbis = new Set(extractedAbis.map((arr) => canonicalizeAbi(arr)));
      const allGeneratedKeys = new Set(extractedAbis.flatMap((arr) => canonicalizeAbiEntries(arr).map((e) => e.key)));

      for (const artifact of abiFiles) {
        const expectedCanon = canonicalizeAbi(artifact.abi);
        if (!expectedCanon || expectedCanon === "[]") continue;
        if (canonicalGeneratedAbis.has(expectedCanon)) continue;
        const expectedEntries = canonicalizeAbiEntries(artifact.abi);
        const missingEntry = expectedEntries.find((e) => !allGeneratedKeys.has(e.key));
        return {
          checked: true,
          ok: false,
          message: missingEntry
            ? `wagmi ABI output ${path.relative(root, wagmiOut)} is out of sync with ${artifact.name} (missing or mismatched ${missingEntry.key}); run \`pnpm exec wagmi generate\``
            : `wagmi ABI output ${path.relative(root, wagmiOut)} is out of sync with ${artifact.name} (canonical ABI mismatch); run \`pnpm exec wagmi generate\``,
        };
      }
    }
  }

  return { checked: true, ok: true };
}

export function parseForgeTestJson(stdout: string): ForgeTestSummary {
  const lines = stdout.trim().split("\n").reverse();
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("{")) continue;
    try {
      const parsed = JSON.parse(trimmed) as Record<string, { test_results?: Record<string, { status?: string; reason?: string | null }> }>;
      let passed = 0;
      let failed = 0;
      let skipped = 0;
      const failures: string[] = [];
      for (const [suite, body] of Object.entries(parsed)) {
        const results = body?.test_results;
        if (!results || typeof results !== "object") continue;
        for (const [testName, res] of Object.entries(results)) {
          const status = String(res?.status ?? "").toLowerCase();
          if (status === "success") {
            passed++;
          } else if (status === "skipped") {
            skipped++;
          } else {
            failed++;
            failures.push(`${suite}::${testName}${res?.reason ? ` (${res.reason})` : ""}`);
          }
        }
      }
      return { passed, failed, skipped, failures };
    } catch {
      continue;
    }
  }
  return { passed: 0, failed: 0, skipped: 0, failures: [] };
}

async function prepareFoundryStage(
  ownerDir: string,
  kind: "types" | "tests",
  mode: TestProfile,
): Promise<{ forgeExe: string; fp: TargetFingerprint; inputs: string | undefined } | StageOutcome | undefined> {
  if (!fs.existsSync(path.join(ownerDir, "foundry.toml"))) return undefined;
  const forgeExe = findForge();
  if (!forgeExe) {
    return {
      ok: false,
      summary: "forge is not installed",
      detail: "Install Foundry (https://book.getfoundry.sh) and ensure `forge` is on PATH.",
      cacheable: false,
    };
  }
  return {
    forgeExe,
    fp: await fingerprintSolidity(ownerDir),
    inputs: solidityInputFingerprint(ownerDir, kind, mode),
  };
}

function collectUserSolidityFiles(ownerDir: string): string[] {
  return collectSolidityFiles(ownerDir)
    .filter((abs) => abs.endsWith(".sol"))
    .map((abs) => path.relative(ownerDir, abs).replaceAll(path.sep, "/"))
    .filter((rel) => !/^(?:(?:src|test)\/)?gen\//.test(rel));
}

async function typecheckSolidityOwner(req: TypecheckRequest): Promise<StageOutcome | undefined> {
  const prep = await prepareFoundryStage(req.ownerDir, "types", "normal");
  if (!prep || "ok" in prep) return prep;
  const { forgeExe, fp, inputs } = prep;
  const skipFormat = isFormatSkipped(req.owner.stages);
  const kept = inputs
    ? await entry(req.root, "types", req.dirPrefix, {
      format: "solidity-types-v3",
      fp: JSON.stringify(fp),
      inputs,
      skipFormat: String(skipFormat),
    })
    : undefined;
  if (kept && recall<boolean>(req.memory, kept)) {
    const wagmi = checkWagmiAbiSync(req.root, req.ownerDir);
    if (!wagmi.ok) {
      return {
        ok: false,
        summary: "wagmi ABI output is out of sync with Foundry artifacts",
        detail: wagmi.message ?? "Run `pnpm exec wagmi generate`.",
        cacheable: false,
      };
    }
    return {
      ok: true,
      summary: "Solidity contracts pass policy lint and forge build",
      detail: "",
      cacheable: true,
    };
  }

  const userSolFiles = !skipFormat ? collectUserSolidityFiles(req.ownerDir) : [];
  const [policyFailure, fmtRes, built] = await Promise.all([
    policyLintStageFailure(req.ownerDir, "solidity"),
    userSolFiles.length
      ? exec(forgeExe, ["fmt", "--check", ...userSolFiles], req.ownerDir, process.env, undefined, req.memory.actionSignal)
      : Promise.resolve(undefined),
    exec(
      forgeExe,
      ["build", "--deny-warnings", "--sizes", "--extra-output-files", "abi"],
      req.ownerDir,
      process.env,
      undefined,
      req.memory.actionSignal,
    ),
  ]);

  if (policyFailure) return policyFailure;

  if (fmtRes && (fmtRes.status !== 0 || fmtRes.stopped)) {
    const fmtOut = `${fmtRes.stdout}\n${fmtRes.stderr}`.trim();
    return {
      ok: false,
      summary: "Solidity contracts failed forge fmt --check",
      detail: fmtRes.stopped ? `${fmtRes.stopped}\n${fmtOut}`.trim() : fmtOut,
      cacheable: false,
    };
  }

  const output = `${built.stdout}\n${built.stderr}`.trim();
  if (built.status !== 0 || built.stopped) {
    return {
      ok: false,
      summary: "Solidity contracts failed forge build",
      detail: built.stopped ? `${built.stopped}\n${output}`.trim() : output,
      cacheable: false,
    };
  }

  const wagmi = checkWagmiAbiSync(req.root, req.ownerDir);
  if (!wagmi.ok) {
    return {
      ok: false,
      summary: "wagmi ABI output is out of sync with Foundry artifacts",
      detail: wagmi.message ?? "Run `pnpm exec wagmi generate`.",
      cacheable: false,
    };
  }

  if (kept) store(req.memory, kept, true);
  return {
    ok: true,
    summary: "Solidity contracts pass policy lint and forge build",
    detail: "",
    cacheable: true,
  };
}

const SOL_INT_BOUNDS: Readonly<Record<string, readonly [bigint, bigint]>> = {
  U8: [0n, (1n << 8n) - 1n],
  I8: [-(1n << 7n), (1n << 7n) - 1n],
  U16: [0n, (1n << 16n) - 1n],
  I16: [-(1n << 15n), (1n << 15n) - 1n],
  U32: [0n, (1n << 32n) - 1n],
  I32: [-(1n << 31n), (1n << 31n) - 1n],
  U64: [0n, (1n << 64n) - 1n],
  I64: [-(1n << 63n), (1n << 63n) - 1n],
  U128: [0n, (1n << 128n) - 1n],
  I128: [-(1n << 127n), (1n << 127n) - 1n],
  U256: [0n, (1n << 256n) - 1n],
  I256: [-(1n << 255n), (1n << 255n) - 1n],
};

function resolveSolBoundKey(ir: ModuleIR, t: Json): string | undefined {
  if (!t || typeof t !== "object") return undefined;
  if (t.kind === "const") {
    const def = ir.typedefs.find((d) => d.name === t.name || d.base === t.name);
    const label = (def?.base ?? String(t.name)).split("::").pop();
    if (label && SOL_INT_BOUNDS[label]) return label;
    if (def) return resolveSolBoundKey(ir, def.type);
  }
  const nk = ir.types.numericKind(t);
  return nk && SOL_INT_BOUNDS[nk] ? nk : undefined;
}

function resolveSolSpecial(ir: ModuleIR, t: Json): "Address" | "Bytes32" | "Bytes" | undefined {
  if (!t || typeof t !== "object" || t.kind !== "const") return undefined;
  const def = ir.typedefs.find((d) => d.name === t.name || d.base === t.name);
  const label = (def?.base ?? String(t.name)).split("::").pop();
  if (label === "Address" || label === "Bytes32" || label === "Bytes") return label;
  return def ? resolveSolSpecial(ir, def.type) : undefined;
}

function toDeterministicAddress(raw: unknown): string {
  const s = String(raw ?? "");
  if (/^0x[0-9a-fA-F]{40}$/.test(s)) return s;
  const hex = createHash("sha256").update(s).digest("hex").slice(0, 40);
  return `0x${hex}`;
}

function toDeterministicBytes32(raw: unknown): string {
  const s = typeof raw === "object" && raw !== null && "digest" in raw
    ? String((raw as { digest?: unknown }).digest ?? "")
    : String(raw ?? "");
  if (/^0x[0-9a-fA-F]{64}$/.test(s)) return s;
  const hex = createHash("sha256").update(s).digest("hex");
  return `0x${hex}`;
}

function toHexBytes(raw: unknown): string {
  if (Array.isArray(raw)) {
    const buf = Buffer.from(raw.map((n) => Number(n) & 0xff));
    return `0x${buf.toString("hex")}`;
  }
  const s = String(raw ?? "");
  if (/^0x[0-9a-fA-F]*$/.test(s) && s.length % 2 === 0) return s;
  return `0x${Buffer.from(s, "utf8").toString("hex")}`;
}

function parseExactBigInt(raw: unknown, where: string): bigint {
  if (typeof raw === "bigint") return raw;
  if (typeof raw === "number") {
    if (!Number.isInteger(raw)) throw new Error(`${where}: non-integer numeric value ${raw}`);
    return BigInt(raw);
  }
  if (typeof raw === "string" && /^-?\d+$/.test(raw.trim())) {
    return BigInt(raw.trim());
  }
  throw new Error(`${where}: invalid integer value ${JSON.stringify(raw)}`);
}

function toJsonIntValue(val: bigint): number | string {
  return val >= BigInt(Number.MIN_SAFE_INTEGER) && val <= BigInt(Number.MAX_SAFE_INTEGER)
    ? Number(val)
    : val.toString();
}

function extractMapEntries(raw: unknown): [unknown, unknown][] {
  if (raw instanceof Map) return [...raw.entries()];
  if (Array.isArray(raw)) {
    return raw.map((item) => {
      if (Array.isArray(item) && item.length >= 2) return [item[0], item[1]];
      if (item && typeof item === "object" && "key" in item && "value" in item) {
        return [(item as { key: unknown }).key, (item as { value: unknown }).value];
      }
      return [undefined, undefined];
    });
  }
  if (raw && typeof raw === "object") {
    return Object.entries(raw as Record<string, unknown>);
  }
  return [];
}

function normalizeSolidityValue(ir: ModuleIR, t0: Json, raw: unknown, where: string): unknown {
  const boundKey = resolveSolBoundKey(ir, t0);
  if (boundKey) {
    const [min, max] = SOL_INT_BOUNDS[boundKey]!;
    const bi = parseExactBigInt(raw, where);
    if (bi < min || bi > max) {
      throw new Error(`${where}: ${boundKey} value ${bi} out of bounds [${min}, ${max}]`);
    }
    return toJsonIntValue(bi);
  }
  const special = resolveSolSpecial(ir, t0);
  if (special === "Address") return toDeterministicAddress(raw);
  if (special === "Bytes32") return toDeterministicBytes32(raw);
  if (special === "Bytes") return toHexBytes(raw);

  const resolved = ir.types.resolve(t0);
  if (resolved.kind === "bool") return Boolean(raw);
  if (resolved.kind === "str") return String(raw ?? "");
  if (resolved.kind === "list" || resolved.kind === "set") {
    const arr = Array.isArray(raw) ? raw : [];
    return arr.map((item, idx) => normalizeSolidityValue(ir, resolved.elem, item, `${where}[${idx}]`));
  }
  if (resolved.kind === "fun") {
    const entries = extractMapEntries(raw);
    return entries.map(([k, v], idx) => ({
      key: normalizeSolidityValue(ir, resolved.arg, k, `${where}[${idx}].key`),
      value: normalizeSolidityValue(ir, resolved.res, v, `${where}[${idx}].value`),
    }));
  }
  if (resolved.kind === "sum") {
    const decl = t0.kind === "const" ? ir.types.typedef(t0.name) : ir.types.named(t0, "sum");
    const sum = decl ? ir.types.resolve(decl.type) : resolved;
    const variants = ir.types.fields(sum);
    const tagStr = typeof raw === "string"
      ? raw
      : raw && typeof raw === "object" && "tag" in raw
        ? String((raw as { tag: unknown }).tag)
        : "";
    const ord = variants.findIndex((v) => v.fieldName === tagStr);
    if (ord < 0) {
      throw new Error(`${where}: unknown enum variant ${JSON.stringify(tagStr)}`);
    }
    if (!ir.types.tagged(sum)) return ord;
    const variant = variants[ord]!;
    const out: Record<string, unknown> = { tag: ord };
    const carried = ir.types.payload(variant);
    if (carried) {
      const payloadRaw = raw && typeof raw === "object" && "value" in raw
        ? (raw as { value: unknown }).value
        : raw;
      out[toSolidityCamel(variant.fieldName)] = normalizeSolidityValue(
        ir,
        carried,
        payloadRaw,
        `${where}.${variant.fieldName}`,
      );
    }
    return out;
  }
  if (resolved.kind === "rec") {
    const decl = t0.kind === "const" ? ir.types.typedef(t0.name) : ir.types.named(t0, "rec");
    const rec = decl ? ir.types.resolve(decl.type) : resolved;
    const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const f of ir.types.fields(rec)) {
      const fResolved = ir.types.resolve(f.fieldType);
      const val = normalizeSolidityValue(ir, f.fieldType, src[f.fieldName], `${where}.${f.fieldName}`);
      out[f.fieldName] = val;
      if (fResolved.kind === "list" || fResolved.kind === "set" || fResolved.kind === "fun") {
        out[`${f.fieldName}__len`] = Array.isArray(val) ? val.length : 0;
      }
    }
    return out;
  }
  return raw;
}

const replayTest = "^test_replayQuintTraces\\(\\)$";

export function normalizeSolidityReplayFixture(
  ir: ModuleIR,
  traces: readonly Step[][],
): { readonly stepCount: number; readonly steps: readonly NormalizedSolidityStep[] } {
  const transitionsByName = new Map(ir.roles.transitions.map((t) => [t.name, t]));
  const steps: NormalizedSolidityStep[] = [];
  for (let ti = 0; ti < traces.length; ti++) {
    const trace = traces[ti] ?? [];
    for (let si = 0; si < trace.length; si++) {
      const step = trace[si]!;
      const ev = step.event as (Record<string, unknown> & { type?: string }) | undefined;
      const hasEvent = ev !== undefined;
      const eventType = ev?.type ?? "";
      const sender = typeof ev?.by === "string" ? ev.by : "";
      const senderAddr = toDeterministicAddress(sender);
      const argsObj: Record<string, unknown> = {};
      const where = `trace[${ti}][${si}]`;
      if (hasEvent) {
        const transition = transitionsByName.get(eventType);
        if (!transition) throw new Error(`${where}: unknown event ${eventType}`);
        for (const p of transition.params) {
          if (!Object.hasOwn(ev, p.name) || (p.name === "by" && typeof ev.by !== "string")) {
            throw new Error(`${where}: missing ${eventType} argument ${p.name}`);
          }
          if (p.name === "by") continue;
          const pResolved = ir.types.resolve(p.type);
          const val = normalizeSolidityValue(ir, p.type, ev[p.name], `${where}.event.${p.name}`);
          argsObj[p.name] = val;
          if (pResolved.kind === "list" || pResolved.kind === "set" || pResolved.kind === "fun") {
            argsObj[`${p.name}__len`] = Array.isArray(val) ? val.length : 0;
          }
        }
      }
      let stateObj: Record<string, unknown> = {};
      if (ir.roles.stateType) {
        if (step.state === undefined) throw new Error(`${where}: missing contract state`);
        const resolved = ir.types.resolve(ir.roles.stateType);
        const normalized = normalizeSolidityValue(ir, ir.roles.stateType, step.state, `trace[${ti}][${si}].state`);
        stateObj = resolved.kind === "rec" && normalized && typeof normalized === "object" && !Array.isArray(normalized)
          ? normalized as Record<string, unknown>
          : { value: normalized };
      }
      steps.push({ traceIndex: ti, stepIndex: si, hasEvent, eventType, sender, senderAddr, args: argsObj, state: stateObj });
    }
  }
  return { stepCount: steps.length, steps };
}

const MAX_REPLAY_ENV_BYTES = 48_000;

function chunkSolidityReplaySteps(steps: readonly NormalizedSolidityStep[]): string[] {
  if (!steps.length) return [];
  const byTrace = new Map<number, NormalizedSolidityStep[]>();
  for (const step of steps) {
    const list = byTrace.get(step.traceIndex) ?? [];
    list.push(step);
    byTrace.set(step.traceIndex, list);
  }
  const payloads: string[] = [];
  let batch: NormalizedSolidityStep[] = [];
  for (const traceSteps of byTrace.values()) {
    const candidate = [...batch, ...traceSteps];
    const encoded = JSON.stringify({ stepCount: candidate.length, steps: candidate });
    if (batch.length > 0 && Buffer.byteLength(encoded, "utf8") > MAX_REPLAY_ENV_BYTES) {
      payloads.push(JSON.stringify({ stepCount: batch.length, steps: batch }));
      batch = [...traceSteps];
    } else {
      batch = candidate;
    }
  }
  if (batch.length > 0) {
    payloads.push(JSON.stringify({ stepCount: batch.length, steps: batch }));
  }
  return payloads;
}

async function replaySolidityOwner(req: ReplayRequest): Promise<StageOutcome> {
  if (!req.traces.length) return { ok: true, summary: "Foundry replay skipped (no traces supplied)", cacheable: false };
  if (req.traces.some((trace) => !trace.length)) return { ok: false, summary: "Foundry replay requires an observation in every trace", cacheable: false };
  if (!fs.existsSync(path.join(req.ownerDir, "foundry.toml"))) {
    return { ok: false, summary: `no foundry.toml found in ${req.ownerDir}`, cacheable: false };
  }
  const forgeExe = findForge();
  if (!forgeExe) {
    return {
      ok: false,
      summary: "forge is not installed",
      detail: "Install Foundry (https://book.getfoundry.sh) and ensure `forge` is on PATH.",
      cacheable: false,
    };
  }
  const pascalName = toSolidityPascal(req.spec.name);
  const customHarnessRel = `test/${pascalName}ReplayHarness.t.sol`;
  const relReplayPath = fs.existsSync(path.join(req.ownerDir, customHarnessRel))
    ? customHarnessRel
    : `test/gen/${pascalName}Replay.t.sol`;
  const absReplayPath = path.join(req.ownerDir, relReplayPath);
  if (!fs.existsSync(absReplayPath)) {
    return {
      ok: false,
      summary: `missing generated Solidity replay harness at ${relReplayPath}`,
      cacheable: false,
    };
  }

  let fixture: { readonly stepCount: number; readonly steps: readonly NormalizedSolidityStep[] };
  try {
    fixture = normalizeSolidityReplayFixture(req.model.ir, req.traces);
  } catch (error) {
    return {
      ok: false,
      summary: `Solidity replay fixture normalization failed for ${req.spec.name}`,
      detail: error instanceof Error ? error.message : String(error),
      cacheable: false,
    };
  }

  const replayArtifact = relReplayPath === customHarnessRel ? "" : `${pascalName}.sol:${pascalName}`;
  if (replayArtifact && !fs.existsSync(path.join(req.ownerDir, "src", `${pascalName}.sol`))) {
    return {
      ok: false,
      summary: `Foundry replay requires src/${pascalName}.sol or a deployment harness at ${customHarnessRel}`,
      detail: `Extend ${pascalName}ReplayTest and override _deployReplayTarget() to return a new contract for each trace.`,
      cacheable: false,
    };
  }
  const payloads = chunkSolidityReplaySteps(fixture.steps);
  const traceHash = digest(payloads.join("\n"));
  const fp = await fingerprintSolidity(req.ownerDir);
  const inputs = solidityInputFingerprint(req.ownerDir, "tests", "normal");
  const relOwner = path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/");
  const kept = inputs
    ? await entry(req.root, "action", `solidity-replay:${relOwner}:${req.spec.name}`, {
      format: "solidity-replay-v3",
      fp: JSON.stringify(fp),
      inputs,
      traceHash,
      wireRoundtrip: String(Boolean(req.wireRoundtrip)),
      replayArtifact,
      replayPath: relReplayPath,
    }, false)
    : undefined;
  const okSummary = `Foundry replay agrees with Quint on ${req.traces.length} traces`;
  if (kept && recall<boolean>(req.memory, kept)) {
    return { ok: true, summary: `${okSummary} (cached)`, cacheable: true };
  }

  const runChunk = async (payload: string): Promise<StageOutcome | undefined> => {
    const r = await exec(
      forgeExe,
      ["test", "--match-path", relReplayPath, "--match-test", replayTest, "--threads", "1", "--json"],
      req.ownerDir,
      {
        ...process.env,
        VIBESTACK_REPLAY_JSON: payload,
        VIBESTACK_WIRE_ROUNDTRIP: req.wireRoundtrip ? "1" : "0",
        VIBESTACK_REPLAY_ARTIFACT: replayArtifact,
      },
      undefined,
      req.memory.actionSignal,
    );
    const parsed = parseForgeTestJson(r.stdout);
    const ok = r.status === 0 && !r.stopped && parsed.failed === 0 && parsed.skipped === 0 && parsed.passed === 1;
    if (!ok) {
      const detail = parsed.failures.length
        ? parsed.failures.join("\n")
        : `${r.stdout}\n${r.stderr}`.trim();
      return {
        ok: false,
        summary: `Foundry replay disagreed with Quint on ${req.spec.name}`,
        detail: r.stopped ? `${r.stopped}\n${detail}`.trim() : detail,
        cacheable: false,
      };
    }
    return undefined;
  };

  const firstFail = await runChunk(payloads[0]!);
  if (firstFail) return firstFail;
  if (payloads.length > 1) {
    const restFails = await pool(payloads.slice(1), runChunk, Math.min(4, os.availableParallelism()));
    const failed = restFails.find((f): f is StageOutcome => Boolean(f));
    if (failed) return failed;
  }

  if (kept) store(req.memory, kept, true);
  return { ok: true, summary: okSummary, cacheable: true };
}

export async function verifyForgeDeployScript(
  ownerDir: string,
  forgeExe: string,
  signal?: AbortSignal,
): Promise<StageOutcome | undefined> {
  const scriptPath = path.join(ownerDir, "script", "Deploy.s.sol");
  if (!fs.existsSync(scriptPath)) return undefined;
  const r = await exec(forgeExe, ["script", "script/Deploy.s.sol", "--offline"], ownerDir, process.env, undefined, signal);
  if (r.status === 0 && !r.stopped) return undefined;
  const output = `${r.stdout}\n${r.stderr}`.trim();
  return {
    ok: false,
    summary: "Foundry deploy script dry-run failed (script/Deploy.s.sol)",
    detail: r.stopped ? `${r.stopped}\n${output}`.trim() : output,
    cacheable: false,
  };
}

export function forgeTestArgsForMode(mode: TestProfile): string[] {
  return ["test", "--json", "--no-match-test", replayTest, "--fuzz-runs", mode === "nightly" ? "2048" : "256"];
}

async function testSolidityOwner(req: TestRequest): Promise<StageOutcome | undefined> {
  const prep = await prepareFoundryStage(req.ownerDir, "tests", req.mode);
  if (!prep || "ok" in prep) return prep;
  const { forgeExe, fp, inputs } = prep;
  const kept = !req.fresh && inputs
    ? await entry(req.root, "tests", req.dirPrefix, { format: "solidity-tests-v5", fp: JSON.stringify(fp), inputs, mode: req.mode })
    : undefined;
  if (kept && recall<boolean>(req.memory, kept)) {
    return { ok: true, summary: "Foundry tests pass (cached)", detail: "", cacheable: true };
  }

  const r = await exec(forgeExe, forgeTestArgsForMode(req.mode), req.ownerDir, process.env, undefined, req.memory.actionSignal);
  const parsed = parseForgeTestJson(r.stdout);
  if (r.status !== 0 || r.stopped || parsed.failed > 0) {
    const detail = parsed.failures.length ? parsed.failures.join("\n") : `${r.stdout}\n${r.stderr}`.trim();
    return {
      ok: false,
      summary: `Foundry tests failed (${parsed.failed || 1} failed)`,
      detail,
      cacheable: false,
    };
  }

  if (!parsed.passed) {
    return {
      ok: false,
      summary: "Foundry reported no passing tests",
      detail: `${parsed.skipped} skipped. Check the Forge test filters and JSON output.`,
      cacheable: false,
    };
  }
  const deployFailure = await verifyForgeDeployScript(req.ownerDir, forgeExe, req.memory.actionSignal);
  if (deployFailure) return deployFailure;

  if (kept) store(req.memory, kept, true);
  return {
    ok: true,
    summary: `Foundry tests pass (${parsed.passed} passed${parsed.skipped ? `, ${parsed.skipped} skipped` : ""})`,
    detail: "",
    cacheable: true,
  };
}

export const solidityTarget: TargetBackend = {
  id: "solidity",
  label: "Solidity (Foundry)",
  mode: "contract-conformance",
  extensions: SOLIDITY_EXTENSIONS,
  manifestFiles: SOLIDITY_MANIFESTS,
  lockFiles: SOLIDITY_LOCKFILES,
  ignoreDirs: SOLIDITY_IGNORE_DIRS,
  emitOwner: emitSolidityOwner,
  replay: replaySolidityOwner,
  typecheck: typecheckSolidityOwner,
  runTests: testSolidityOwner,
  fingerprint: fingerprintSolidity,
  fastStamps: solidityFastStamps,
  inputFingerprint: solidityInputFingerprint,
  isTestFile(relPosixPath: string): boolean {
    return /\.t\.sol$/.test(relPosixPath);
  },
};
