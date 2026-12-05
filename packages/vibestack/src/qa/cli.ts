import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type * as TS from "typescript";
import { loadConfig } from "../config.ts";
import { heading } from "../parse.ts";
import { escapeRegex, findBin } from "../run.ts";
import { fileCitations, pool, tsApi } from "../util.ts";
import {
  clearQaCache,
  computeStoryFingerprint,
  planQa,
  recordQaReceipt,
  recordQaReceipts,
  type QaPlan,
  type QaPlanEntry,
  type QaReceipt,
  type QaReceiptStatus,
  type RecordQaReceiptInput,
} from "./cache.ts";
import { writeEvidenceBundle } from "./evidence.ts";
import { discoverCodeDirs, discoverStories, findStories, type QaStory } from "./stories.ts";

export interface QaCliIo {
  stdout?: (text: string) => void;
  stderr?: (text: string) => void;
}

export const QA_USAGE = `usage: vibestack qa <command> [options]

Story-driven cached QA engine keyed to spec/**/*.md stories.

  plan [--changed] [--base <ref>] [--story <query>] [--all] [--branch <name>] [--summary] [--json]
      Show per-story QA cache status (cached, stale, failed, new, uncovered) and
      which stories/tests would run. Use --summary for compact output without the full stories array.

  run [--changed] [--base <ref>] [--story <query>] [--all] [--no-cache] [--branch <name>] [--summary] [--json]
      Execute Vitest only on test files linked to selected non-cached stories,
      recording pass/fail receipts in .cache/qa/receipts.json and writing
      structured failure evidence bundles under .cache/qa/evidence/.

  record --story <id-or-query> --status <pass|fail> [--evidence <path>] [--note <text>] [--branch <name>] [--json]
      Record an exploratory or visual QA receipt keyed to the story's current fingerprint.

  status [--branch <name>] [--summary] [--json]
      Show story coverage and cache hit/stale/failed/new/uncovered breakdown.

  clean [--json]
      Clear .cache/qa/ receipts and evidence bundles.`;

interface ParsedFlags {
  json: boolean;
  summary: boolean;
  changed?: boolean;
  all: boolean;
  noCache: boolean;
  base?: string;
  story?: string;
  status?: string;
  evidence?: string;
  note?: string;
  branch?: string;
  positionals: string[];
}

const VALUE_FLAG_KEYS: Record<string, "base" | "story" | "status" | "evidence" | "note" | "branch"> = {
  "--base": "base",
  "--story": "story",
  "--status": "status",
  "--evidence": "evidence",
  "--note": "note",
  "--branch": "branch",
};

function parseFlags(args: readonly string[]): ParsedFlags {
  const out: ParsedFlags = { json: false, summary: false, all: false, noCache: false, positionals: [] };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--") {
      out.positionals.push(...args.slice(i + 1));
      break;
    }
    if (arg === "--json") { out.json = true; continue; }
    if (arg === "--summary") { out.summary = true; continue; }
    if (arg === "--changed") { out.changed = true; continue; }
    if (arg === "--all") { out.all = true; continue; }
    if (arg === "--no-cache") { out.noCache = true; continue; }

    const eqIdx = arg.startsWith("--") ? arg.indexOf("=") : -1;
    if (eqIdx > 2) {
      const flagName = arg.slice(0, eqIdx);
      const key = VALUE_FLAG_KEYS[flagName];
      if (!key) throw new Error(`unknown option: ${flagName}`);
      out[key] = arg.slice(eqIdx + 1);
      continue;
    }

    const valueKey = VALUE_FLAG_KEYS[arg];
    if (valueKey) {
      const value = args[i + 1];
      if (value === undefined) throw new Error(`${arg} requires a value`);
      out[valueKey] = value;
      i += 1;
      continue;
    }

    if (arg.startsWith("-")) throw new Error(`unknown option: ${arg}`);
    out.positionals.push(arg);
  }
  return out;
}

interface VitestJsonAssertionResult {
  fullName?: string;
  title?: string;
  status?: string;
  duration?: number;
  failureMessages?: string[];
}

interface VitestJsonFileResult {
  name?: string;
  status?: string;
  message?: string;
  startTime?: number;
  endTime?: number;
  assertionResults?: VitestJsonAssertionResult[];
}

interface VitestAssertionOutcome {
  fullName: string;
  title: string;
  status: string;
  durationMs: number;
  failureMessages: string[];
}

interface VitestFileOutcome {
  passed: boolean;
  durationMs: number;
  messages: string[];
  assertions: VitestAssertionOutcome[];
}

interface VitestRunOutcome {
  exitCode: number;
  reportSuccess?: boolean;
  timedOut: boolean;
  stdout: string;
  stderr: string;
  durationMs: number;
  fileResults: Map<string, VitestFileOutcome>;
}

const BROWSER_TEST_FILE_RE = /\.browser\.test\.[^/.]+$/;

function isBrowserTestFile(file: string): boolean {
  return BROWSER_TEST_FILE_RE.test(file);
}

function toPosix(rel: string): string {
  return rel.split(path.sep).join("/");
}

const VITEST_CONFIG_NAMES = [
  "vitest.config.ts",
  "vitest.config.mts",
  "vitest.config.cts",
  "vitest.config.js",
  "vitest.config.mjs",
  "vitest.config.cjs",
  "vitest.workspace.ts",
  "vitest.workspace.js",
  "vite.config.ts",
  "vite.config.mts",
  "vite.config.js",
  "vite.config.mjs",
];

function findVitestConfig(dir: string): string | undefined {
  for (const name of VITEST_CONFIG_NAMES) {
    const candidate = path.join(dir, name);
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

function hasVitestConfig(dir: string): boolean {
  return findVitestConfig(dir) !== undefined;
}

function hasBrowserProjectConfig(dir: string): boolean {
  const cfg = findVitestConfig(dir);
  if (!cfg) return false;
  try {
    const text = fs.readFileSync(cfg, "utf8");
    return text.includes("vibestack/testing/vitest")
      || /\bname\s*:\s*["']browser["']/.test(text)
      || /\bbrowser\s*:\s*\{/.test(text);
  } catch {
    return false;
  }
}

interface ParsedTestBlock {
  kind: "describe" | "test";
  title: string;
  fullName: string;
  startLine: number;
  endLine: number;
}

export interface SurgicalBlockMatcher {
  kind: "describe" | "test";
  fullName: string;
}

const STATIC_TEST_MODIFIERS = new Set([
  "only",
  "skip",
  "todo",
  "concurrent",
  "sequential",
  "effect",
  "scoped",
  "live",
  "fails",
  "shuffle",
]);
const CALL_TEST_MODIFIERS = new Set(["skipIf", "runIf"]);

function classifyTestCallee(
  ts: typeof TS,
  expr: TS.Expression,
): { kind: "describe" | "test"; dynamic: boolean } | undefined {
  if (ts.isIdentifier(expr)) {
    if (expr.text === "describe") return { kind: "describe", dynamic: false };
    if (expr.text === "it" || expr.text === "test") return { kind: "test", dynamic: false };
    return undefined;
  }
  if (ts.isPropertyAccessExpression(expr)) {
    const base = classifyTestCallee(ts, expr.expression);
    if (!base) return undefined;
    const prop = expr.name.text;
    if (base.dynamic || !STATIC_TEST_MODIFIERS.has(prop)) {
      return { kind: base.kind, dynamic: true };
    }
    return base;
  }
  if (ts.isCallExpression(expr)) {
    if (ts.isPropertyAccessExpression(expr.expression)) {
      const prop = expr.expression.name.text;
      const base = classifyTestCallee(ts, expr.expression.expression);
      if (!base) return undefined;
      if (!base.dynamic && CALL_TEST_MODIFIERS.has(prop)) {
        return base;
      }
      return { kind: base.kind, dynamic: true };
    }
    const base = classifyTestCallee(ts, expr.expression);
    if (!base) return undefined;
    return { kind: base.kind, dynamic: true };
  }
  if (ts.isTaggedTemplateExpression(expr)) {
    const base = classifyTestCallee(ts, expr.tag);
    if (!base) return undefined;
    return { kind: base.kind, dynamic: true };
  }
  return undefined;
}

function isCommentOrBlankLine(trimmed: string): boolean {
  return !trimmed || trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*") || trimmed.startsWith("*/");
}

function parseTestBlocks(filePath: string, text: string): { blocks: ParsedTestBlock[]; hasDynamicBlock: boolean } {
  const ts = tsApi();
  const scriptKind = filePath.endsWith(".vibex")
    ? ts.ScriptKind.TSX
    : filePath.endsWith(".vibe")
      ? ts.ScriptKind.TS
      : undefined;
  const sf = ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true, scriptKind);
  const blocks: ParsedTestBlock[] = [];
  const describeStack: string[] = [];
  let hasDynamicBlock = false;

  const visit = (node: TS.Node): void => {
    if (ts.isTaggedTemplateExpression(node)) {
      if (!(ts.isCallExpression(node.parent) && node.parent.expression === node)) {
        const tagged = classifyTestCallee(ts, node.tag);
        if (tagged) hasDynamicBlock = true;
      }
      ts.forEachChild(node, visit);
      return;
    }

    if (ts.isCallExpression(node)) {
      const isChainedCallee = ts.isCallExpression(node.parent) && node.parent.expression === node;
      if (isChainedCallee) {
        for (const arg of node.arguments) visit(arg);
        return;
      }

      const classified = classifyTestCallee(ts, node.expression);
      if (classified) {
        const firstArg = node.arguments[0];
        if (classified.dynamic || !firstArg || !ts.isStringLiteral(firstArg)) {
          hasDynamicBlock = true;
          ts.forEachChild(node, visit);
          return;
        }
        const title = firstArg.text;
        const fullName = [...describeStack, title].join(" ");
        const startLine = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
        const endLine = sf.getLineAndCharacterOfPosition(node.getEnd()).line + 1;
        blocks.push({ kind: classified.kind, title, fullName, startLine, endLine });
        if (classified.kind === "describe") {
          describeStack.push(title);
          for (const arg of node.arguments) visit(arg);
          describeStack.pop();
        } else {
          for (const arg of node.arguments) visit(arg);
        }
        return;
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(sf);
  return { blocks, hasDynamicBlock };
}

export interface SurgicalTestFilter {
  pattern: string;
  storyBlocks: Map<string, string[]>;
  storyMatchers: Map<string, SurgicalBlockMatcher[]>;
}

function formatSurgicalAnchor(block: SurgicalBlockMatcher): string {
  return block.kind === "describe"
    ? `^${escapeRegex(block.fullName)}(?:\\s|$)`
    : `^${escapeRegex(block.fullName)}$`;
}

function matchesSurgicalBlock(assertion: VitestAssertionOutcome, block: SurgicalBlockMatcher): boolean {
  const name = assertion.fullName.trim();
  if (block.kind === "test") {
    return name === block.fullName;
  }
  return name === block.fullName || (name.startsWith(block.fullName) && /^\s/.test(name.slice(block.fullName.length)));
}

/**
 * Resolve a surgical Vitest `-t` filter for `absTestFile` when every selected story's
 * citations map cleanly to concrete `describe`/`it`/`test` blocks and at least one
 * unselected block exists in the file. Returns `undefined` to safely run the whole file.
 */
export function resolveSurgicalTestFilter(
  absTestFile: string,
  selectedStories: readonly QaStory[],
  specDir = "spec",
): SurgicalTestFilter | undefined {
  if (selectedStories.length === 0 || !fs.existsSync(absTestFile)) return undefined;
  let text: string;
  try {
    text = fs.readFileSync(absTestFile, "utf8");
  } catch {
    return undefined;
  }

  const lines = text.split(/\r?\n/);
  const { blocks, hasDynamicBlock } = parseTestBlocks(absTestFile, text);
  if (blocks.length < 2 || hasDynamicBlock) return undefined;

  const blockByStartLine = new Map<number, ParsedTestBlock>();
  for (const block of blocks) {
    if (!blockByStartLine.has(block.startLine)) blockByStartLine.set(block.startLine, block);
  }

  const citations = fileCitations(absTestFile, text, specDir);
  if (!citations.length) return undefined;

  const storyIdsByTarget = new Map<string, string[]>();
  const addTarget = (targetKey: string, storyId: string) => {
    const list = storyIdsByTarget.get(targetKey);
    if (list) list.push(storyId);
    else storyIdsByTarget.set(targetKey, [storyId]);
  };
  for (const story of selectedStories) {
    addTarget(`${story.spec}\0${story.title}`, story.id);
    for (const rule of story.rules) {
      addTarget(`${story.spec}\0${heading(rule)}`, story.id);
    }
  }

  const storyBlocks = new Map<string, Set<string>>();
  const storyMatchers = new Map<string, Map<string, SurgicalBlockMatcher>>();
  for (const story of selectedStories) {
    storyBlocks.set(story.id, new Set());
    storyMatchers.set(story.id, new Map());
  }

  const selectedBlocks = new Set<ParsedTestBlock>();

  for (const row of citations) {
    const matchedStoryIds = storyIdsByTarget.get(`${row.spec}\0${row.heading}`);
    if (!matchedStoryIds?.length) continue;

    const colon = row.at.lastIndexOf(":");
    const citeLine = colon > 0 ? Number.parseInt(row.at.slice(colon + 1), 10) : NaN;
    if (!Number.isFinite(citeLine)) return undefined;

    let targetBlock: ParsedTestBlock | undefined = blockByStartLine.get(citeLine);
    if (!targetBlock) {
      for (let ln = citeLine + 1; ln <= lines.length; ln++) {
        const candidate = blockByStartLine.get(ln);
        if (candidate) {
          targetBlock = candidate;
          break;
        }
        if (!isCommentOrBlankLine(lines[ln - 1].trim())) break;
      }
    }
    if (!targetBlock) {
      const enclosing = blocks.filter((b) => b.startLine <= citeLine && citeLine <= b.endLine);
      if (enclosing.length > 0) {
        targetBlock = enclosing[enclosing.length - 1];
      }
    }
    if (!targetBlock) {
      // File-level citation (e.g. above imports): fall back safely to running the whole file.
      return undefined;
    }

    selectedBlocks.add(targetBlock);
    const matcherKey = `${targetBlock.kind}\0${targetBlock.fullName}`;
    for (const storyId of matchedStoryIds) {
      storyBlocks.get(storyId)!.add(targetBlock.fullName);
      storyMatchers.get(storyId)!.set(matcherKey, { kind: targetBlock.kind, fullName: targetBlock.fullName });
    }
  }

  for (const set of storyBlocks.values()) {
    if (set.size === 0) return undefined;
  }

  const isCoveredBySelected = (candidate: ParsedTestBlock): boolean => {
    for (const sel of selectedBlocks) {
      if (sel === candidate) return true;
      if (sel.startLine <= candidate.startLine && candidate.endLine <= sel.endLine) return true;
    }
    return false;
  };
  const hasUnselectedBlock = blocks.some((b) => !isCoveredBySelected(b));
  if (!hasUnselectedBlock) return undefined;

  const uniquePatterns = [...new Set([...selectedBlocks].map((b) => formatSurgicalAnchor(b)))].sort();
  if (!uniquePatterns.length) return undefined;

  const pattern = uniquePatterns.join("|");
  return {
    pattern,
    storyBlocks: new Map([...storyBlocks.entries()].map(([id, set]) => [id, [...set].sort()])),
    storyMatchers: new Map(
      [...storyMatchers.entries()].map(([id, map]) => [
        id,
        [...map.values()].sort((a, b) => a.fullName.localeCompare(b.fullName) || a.kind.localeCompare(b.kind)),
      ]),
    ),
  };
}

const MISSING_PREBUILD_ERROR_RE = /(?:Cannot find module|Failed to resolve import|ERR_MODULE_NOT_FOUND|ENOENT|Could not resolve)[^\n]*(?:(?:^|[/'"`\s])(?:gen|generated|dist\/test-web|dist)\/|theme\.css)/i;

function detectMissingPrebuildRemediation(messages: readonly string[]): string | undefined {
  for (const msg of messages) {
    if (MISSING_PREBUILD_ERROR_RE.test(msg)) {
      return "Remediation: generated or built artifacts appear missing (e.g. gen/, generated/, dist/). Run `pnpm gen` or `pnpm build` before `vibestack qa run`.";
    }
  }
  return undefined;
}

const MAX_BATCH_OUTPUT_CHARS = 64 * 1024;
const DEFAULT_QA_TIMEOUT_MS = 300_000;
const SIGKILL_GRACE_MS = 5_000;

function appendTail(current: string, chunk: string, maxChars = MAX_BATCH_OUTPUT_CHARS): string {
  const combined = current + chunk;
  return combined.length <= maxChars ? combined : combined.slice(combined.length - maxChars);
}

interface VitestBatchOptions {
  project?: string;
  testNamePattern?: string;
  timeoutMs?: number;
}

async function runVitestBatch(
  root: string,
  pkgDir: string,
  relTestFiles: readonly string[],
  options: VitestBatchOptions = {},
): Promise<VitestRunOutcome> {
  const vitestBin = findBin("vitest", pkgDir) ?? findBin("vitest", root);
  if (!vitestBin) {
    throw new Error("vitest is not installed; run pnpm install");
  }

  const reportDir = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-qa-vitest-"));
  const reportFile = path.join(reportDir, "report.json");
  const started = performance.now();
  const envTimeout = Number(process.env.VIBESTACK_QA_TIMEOUT_MS);
  const timeoutMs = options.timeoutMs ?? (Number.isFinite(envTimeout) && envTimeout > 0 ? envTimeout : DEFAULT_QA_TIMEOUT_MS);

  const args = [
    "run",
    ...(options.project ? ["--project", options.project] : []),
    ...(options.testNamePattern ? ["-t", options.testNamePattern] : []),
    "--reporter=json",
    "--outputFile",
    reportFile,
    ...relTestFiles,
  ];

  try {
    const result = await new Promise<{ exitCode: number; timedOut: boolean; stdout: string; stderr: string }>((resolve, reject) => {
      const child = spawn(
        vitestBin,
        args,
        {
          cwd: pkgDir,
          env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" },
          stdio: ["ignore", "pipe", "pipe"],
        },
      );
      let stdout = "";
      let stderr = "";
      let timedOut = false;
      let killTimer: ReturnType<typeof setTimeout> | undefined;

      const clearTimers = () => {
        clearTimeout(timeoutTimer);
        if (killTimer) clearTimeout(killTimer);
      };

      const timeoutTimer = setTimeout(() => {
        timedOut = true;
        try { child.kill("SIGTERM"); } catch { /* ignore */ }
        killTimer = setTimeout(() => {
          try { child.kill("SIGKILL"); } catch { /* ignore */ }
        }, SIGKILL_GRACE_MS);
        killTimer.unref();
      }, timeoutMs);
      timeoutTimer.unref();

      child.stdout?.on("data", (chunk: Buffer) => { stdout = appendTail(stdout, chunk.toString("utf8")); });
      child.stderr?.on("data", (chunk: Buffer) => { stderr = appendTail(stderr, chunk.toString("utf8")); });
      child.once("error", (err) => {
        clearTimers();
        reject(err);
      });
      child.once("close", (code) => {
        clearTimers();
        const exitCode = timedOut ? (code && code !== 0 ? code : 124) : (code ?? 1);
        resolve({ exitCode, timedOut, stdout, stderr });
      });
    });

    const durationMs = Math.round(performance.now() - started);
    const fileResults = new Map<string, VitestFileOutcome>();
    const realRoot = fs.realpathSync(root);
    let reportSuccess: boolean | undefined;

    if (fs.existsSync(reportFile)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(reportFile, "utf8")) as {
          success?: boolean;
          testResults?: VitestJsonFileResult[];
        };
        if (typeof parsed.success === "boolean") reportSuccess = parsed.success;
        for (const item of parsed.testResults ?? []) {
          if (!item.name) continue;
          let realFile = item.name;
          try { realFile = fs.realpathSync(item.name); } catch { /* keep raw path */ }
          const key = toPosix(path.relative(realRoot, realFile));
          const messages: string[] = [];
          if (item.message) messages.push(item.message.trim());
          const assertions: VitestAssertionOutcome[] = [];
          for (const assertion of item.assertionResults ?? []) {
            const fullName = assertion.fullName || assertion.title || "test";
            const title = assertion.title || fullName;
            const status = assertion.status || "unknown";
            const dur = typeof assertion.duration === "number" && Number.isFinite(assertion.duration)
              ? Math.max(0, assertion.duration)
              : 0;
            const failures = assertion.failureMessages ?? [];
            assertions.push({ fullName, title, status, durationMs: dur, failureMessages: failures });
            if (status === "failed") {
              const details = failures.join("\n").trim();
              messages.push(details ? `${fullName}: ${details}` : fullName);
            }
          }
          const fileDurationMs =
            typeof item.startTime === "number"
            && typeof item.endTime === "number"
            && Number.isFinite(item.endTime - item.startTime)
              ? Math.max(0, Math.round(item.endTime - item.startTime))
              : Math.max(0, Math.round(assertions.reduce((sum, a) => sum + a.durationMs, 0)));
          const allSkipped = assertions.length > 0 && !assertions.some((a) => a.status === "passed");
          let passed = item.status === "passed" && !allSkipped;
          if (allSkipped && item.status === "passed") {
            messages.push(`all ${assertions.length} test(s) were skipped or not executed (${key})`);
          }
          if (result.timedOut) {
            passed = false;
            messages.push(`vitest batch timed out after ${timeoutMs}ms (${key})`);
          }
          fileResults.set(key, {
            passed,
            durationMs: fileDurationMs,
            messages,
            assertions,
          });
        }
      } catch {
        // Fall back to process exit code below.
      }
    }

    return {
      exitCode: result.exitCode,
      ...(reportSuccess !== undefined ? { reportSuccess } : {}),
      timedOut: result.timedOut,
      stdout: result.stdout,
      stderr: result.stderr,
      durationMs,
      fileResults,
    };
  } finally {
    fs.rmSync(reportDir, { recursive: true, force: true });
  }
}

function summarizeStoryForJson(entry: QaPlanEntry) {
  return {
    id: entry.story.id,
    slug: entry.story.slug,
    spec: entry.story.spec,
    title: entry.story.title,
    line: entry.story.line,
    coverage: entry.story.coverage,
    status: entry.status,
    selected: entry.selected,
    fingerprint: entry.fingerprint,
    srcFiles: entry.story.srcFiles,
    testFiles: entry.story.testFiles,
    qaFiles: entry.story.qaFiles,
    changedFiles: entry.changedFiles,
    reason: entry.reason,
    ...(entry.receipt ? { receipt: entry.receipt } : {}),
  };
}

function serializePlan(plan: QaPlan, compact = false) {
  const base = {
    root: plan.root,
    branch: plan.branch,
    defaultBranch: plan.defaultBranch,
    changedFiles: plan.changedFiles,
    unmappedChangedFiles: plan.unmappedChangedFiles,
    ...(plan.warnings.length ? { warnings: plan.warnings } : {}),
    summary: plan.summary,
    selectedTestFiles: plan.selectedTestFiles,
  };
  if (compact) {
    return {
      ...base,
      selectedStoryIds: plan.selectedStories.map((entry) => entry.story.id),
    };
  }
  return {
    ...base,
    stories: plan.stories.map(summarizeStoryForJson),
  };
}

function formatPlanText(plan: QaPlan, title: string, compact = false): string {
  const { summary } = plan;
  const lines = [
    `${title} (branch: ${plan.branch})`,
    `  stories: ${summary.total} total | ${summary.cached} cached | ${summary.stale} stale | ${summary.failed} failed | ${summary.new} new | ${summary.uncovered} uncovered`,
  ];
  if (!compact) {
    for (const entry of plan.stories) {
      const marker = entry.selected ? "*" : " ";
      lines.push(`  ${marker} [${entry.status.padEnd(9)}] ${entry.story.id} — ${entry.reason}`);
    }
  }
  if (plan.selectedTestFiles.length) {
    lines.push(`  selected tests (${plan.selectedTestFiles.length}): ${plan.selectedTestFiles.join(", ")}`);
  }
  if (plan.unmappedChangedFiles.length) {
    lines.push(`  unmapped changed files (${plan.unmappedChangedFiles.length}): ${plan.unmappedChangedFiles.join(", ")}`);
  }
  for (const warning of plan.warnings) {
    lines.push(`  warning: ${warning}`);
  }
  return `${lines.join("\n")}\n`;
}

function formatStoryRef(story: QaStory) {
  return {
    id: story.id,
    slug: story.slug,
    spec: story.spec,
    title: story.title,
    line: story.line,
    coverage: story.coverage,
  };
}

function evaluateStoryRunOutcome(
  planRoot: string,
  planBranch: string,
  entry: QaPlanEntry,
  batchByFile: ReadonlyMap<string, VitestRunOutcome>,
  allFileResults: ReadonlyMap<string, VitestFileOutcome>,
  surgicalFilters: ReadonlyMap<string, SurgicalTestFilter>,
): { receiptInput: RecordQaReceiptInput; evidenceItem?: { storyId: string; summaryPath: string }; passed: boolean } {
  const storyMessages: string[] = [];
  let storyPassed = true;
  let storyDurationMs = 0;

  for (const testFile of entry.story.testFiles) {
    const batch = batchByFile.get(testFile);
    const fileRes = allFileResults.get(testFile);
    const batchUnattributedFailure =
      batch !== undefined
      && (batch.timedOut || batch.exitCode !== 0 || batch.reportSuccess === false)
      && (batch.timedOut || ![...batch.fileResults.values()].some((r) => !r.passed));

    if (!fileRes) {
      storyPassed = false;
      const fallbackMsg = `${batch?.stderr ?? ""}\n${batch?.stdout ?? ""}`.trim().slice(-2000);
      const prefix = batch?.timedOut
        ? `vitest batch timed out (${testFile})`
        : `test file was not executed by Vitest (${testFile})`;
      storyMessages.push(fallbackMsg ? `${prefix}: ${fallbackMsg}` : prefix);
      continue;
    }

    const surgical = surgicalFilters.get(testFile);
    const mappedMatchers = surgical?.storyMatchers.get(entry.story.id);
    if (mappedMatchers?.length) {
      const matchedAssertions = fileRes.assertions.filter(
        (a) => a.status !== "skipped"
          && a.status !== "pending"
          && a.status !== "todo"
          && mappedMatchers.some((block) => matchesSurgicalBlock(a, block)),
      );
      if (matchedAssertions.length === 0) {
        storyPassed = false;
        if (fileRes.messages.length) storyMessages.push(...fileRes.messages);
        storyMessages.push(
          `no non-skipped Vitest assertions ran for story in ${testFile} (expected: ${mappedMatchers.map((m) => m.fullName).join(", ")})`,
        );
        continue;
      }
      storyDurationMs += Math.round(matchedAssertions.reduce((sum, a) => sum + a.durationMs, 0));
      for (const assertion of matchedAssertions) {
        if (assertion.status !== "passed") {
          storyPassed = false;
          const details = assertion.failureMessages.join("\n").trim();
          storyMessages.push(details ? `${assertion.fullName}: ${details}` : assertion.fullName);
        }
      }
      if (!fileRes.passed && !fileRes.assertions.some((a) => a.status === "failed")) {
        storyPassed = false;
        storyMessages.push(...(fileRes.messages.length ? fileRes.messages : [`test file failed outside assertions (${testFile})`]));
      }
      if (batchUnattributedFailure) {
        storyPassed = false;
        const tail = `${batch?.stderr ?? ""}\n${batch?.stdout ?? ""}`.trim().slice(-2000);
        storyMessages.push(
          tail
            ? `vitest batch exited with code ${batch?.exitCode ?? 1} (${testFile}): ${tail}`
            : `vitest batch exited with code ${batch?.exitCode ?? 1} (${testFile})`,
        );
      }
      continue;
    }

    storyDurationMs += fileRes.durationMs;
    if (!fileRes.passed) {
      storyPassed = false;
      storyMessages.push(...fileRes.messages);
    }
    if (batchUnattributedFailure) {
      storyPassed = false;
      const tail = `${batch?.stderr ?? ""}\n${batch?.stdout ?? ""}`.trim().slice(-2000);
      storyMessages.push(
        tail
          ? `vitest batch exited with code ${batch?.exitCode ?? 1} (${testFile}): ${tail}`
          : `vitest batch exited with code ${batch?.exitCode ?? 1} (${testFile})`,
      );
    }
  }

  if (!storyPassed) {
    const remediation = detectMissingPrebuildRemediation(storyMessages);
    if (remediation) storyMessages.push(remediation);
  }

  let evidenceDir: string | undefined;
  let evidenceItem: { storyId: string; summaryPath: string } | undefined;
  if (!storyPassed) {
    const written = writeEvidenceBundle(planRoot, entry.story.slug, {
      storyId: entry.story.id,
      status: "fail",
      timestamp: new Date().toISOString(),
      consoleErrors: [],
      pageErrors: [],
      failedRequests: [],
      overflowFindings: [],
      notes: storyMessages.length ? storyMessages : ["vitest run failed"],
    });
    evidenceDir = written.evidenceDir;
    evidenceItem = { storyId: entry.story.id, summaryPath: written.summaryPath };
  }

  return {
    passed: storyPassed,
    ...(evidenceItem ? { evidenceItem } : {}),
    receiptInput: {
      storyId: entry.story.id,
      fingerprint: entry.fingerprint,
      status: storyPassed ? "pass" : "fail",
      durationMs: storyDurationMs,
      testFiles: entry.story.testFiles,
      ...(evidenceDir ? { evidenceDir } : {}),
      ...(storyMessages[0] ? { note: storyMessages[0].split("\n", 1)[0].slice(0, 200) } : {}),
      branch: planBranch,
    },
  };
}

async function executeQaRun(
  targetRoot: string,
  flags: ParsedFlags,
  out: (text: string) => void,
  err: (text: string) => void,
): Promise<number> {
  const started = performance.now();
  const plan = planQa(targetRoot, {
    changed: flags.changed,
    base: flags.base,
    story: flags.story,
    all: flags.all,
    noCache: flags.noCache,
    branch: flags.branch,
  });

  const runnableStories = plan.selectedStories.filter((entry) => entry.story.testFiles.length > 0);
  const testFiles = [...new Set(runnableStories.flatMap((entry) => entry.story.testFiles))].sort();

  if (testFiles.length === 0) {
    const durationMs = Math.round(performance.now() - started);
    const payload = {
      ok: true,
      skipped: true,
      durationMs,
      ranTestFiles: [] as string[],
      recorded: [] as QaReceipt[],
      evidence: [] as Array<{ storyId: string; summaryPath: string }>,
      plan: serializePlan(plan, flags.summary),
    };
    if (flags.json) {
      out(`${JSON.stringify(payload, null, 2)}\n`);
    } else {
      out(`qa run: skipped Vitest (${plan.summary.cached} cached, ${plan.summary.uncovered} uncovered, 0 test files selected) in ${durationMs}ms\n`);
      for (const warning of plan.warnings) err(`warning: ${warning}\n`);
    }
    return 0;
  }

  const specDir = loadConfig(plan.root).spec.dir;
  const rootHasConfig = hasVitestConfig(plan.root);
  const discoveredCodeDirs = discoverCodeDirs(plan.root)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  const batchPrefixFor = (file: string): string => {
    const prefix = discoveredCodeDirs.find((dir) => file.startsWith(dir)) ?? "";
    if (!prefix) return "";
    const pkgDir = path.join(plan.root, prefix);
    if (!hasVitestConfig(pkgDir) && rootHasConfig) return "";
    return prefix;
  };

  const storiesByTestFile = new Map<string, QaStory[]>();
  for (const entry of runnableStories) {
    for (const testFile of entry.story.testFiles) {
      const list = storiesByTestFile.get(testFile);
      if (list) list.push(entry.story);
      else storiesByTestFile.set(testFile, [entry.story]);
    }
  }

  const surgicalFilters = new Map<string, SurgicalTestFilter>();
  for (const testFile of testFiles) {
    const storiesInFile = storiesByTestFile.get(testFile) ?? [];
    const filter = resolveSurgicalTestFilter(path.join(plan.root, testFile), storiesInFile, specDir);
    if (filter) surgicalFilters.set(testFile, filter);
  }

  interface PlannedBatch {
    key: string;
    prefix: string;
    pkgDir: string;
    browser: boolean;
    files: string[];
    testNamePattern?: string;
  }

  const groupedBatches = new Map<string, PlannedBatch>();
  const singleFileBatches: PlannedBatch[] = [];

  for (const file of testFiles) {
    const prefix = batchPrefixFor(file);
    const pkgDir = prefix ? path.join(plan.root, prefix) : plan.root;
    const browser = isBrowserTestFile(file);
    const surgical = surgicalFilters.get(file);
    if (surgical) {
      singleFileBatches.push({
        key: `single:${prefix}:${browser ? "browser" : "node"}:${file}`,
        prefix,
        pkgDir,
        browser,
        files: [file],
        testNamePattern: surgical.pattern,
      });
      continue;
    }
    const key = `${prefix}\0${browser ? "browser" : "node"}`;
    const existing = groupedBatches.get(key);
    if (existing) existing.files.push(file);
    else groupedBatches.set(key, { key, prefix, pkgDir, browser, files: [file] });
  }

  const plannedBatches = [
    ...[...groupedBatches.values()].sort((a, b) => a.key.localeCompare(b.key)),
    ...singleFileBatches.sort((a, b) => a.key.localeCompare(b.key)),
  ];

  const allFileResults = new Map<string, VitestFileOutcome>();
  const batchByFile = new Map<string, VitestRunOutcome>();

  const runBatch = async (batch: (typeof plannedBatches)[number]) => {
    const pkgRelFiles = batch.files.map((file) => batch.prefix ? file.slice(batch.prefix.length) : file);
    const project = batch.browser && hasBrowserProjectConfig(batch.pkgDir) ? "browser" : undefined;
    const outcome = await runVitestBatch(plan.root, batch.pkgDir, pkgRelFiles, {
      ...(project ? { project } : {}),
      ...(batch.testNamePattern ? { testNamePattern: batch.testNamePattern } : {}),
    });
    return { batch, outcome };
  };

  const nodeBatches = plannedBatches.filter((batch) => !batch.browser);
  const browserBatches = plannedBatches.filter((batch) => batch.browser);
  const nodeConcurrency = Math.min(4, Math.max(1, os.availableParallelism()));
  const browserConcurrency = Math.min(2, Math.max(1, Math.floor(os.availableParallelism() / 2)));
  const [nodeOutcomes, browserOutcomes] = await Promise.all([
    pool(nodeBatches, runBatch, nodeConcurrency),
    pool(browserBatches, runBatch, browserConcurrency),
  ]);

  for (const { batch, outcome } of [...nodeOutcomes, ...browserOutcomes]) {
    for (const file of batch.files) batchByFile.set(file, outcome);
    for (const [file, res] of outcome.fileResults) {
      allFileResults.set(file, res);
    }
  }

  const receiptInputs: RecordQaReceiptInput[] = [];
  const evidence: Array<{ storyId: string; summaryPath: string }> = [];
  let failedCount = 0;

  for (const entry of runnableStories) {
    const evaluated = evaluateStoryRunOutcome(
      plan.root,
      plan.branch,
      entry,
      batchByFile,
      allFileResults,
      surgicalFilters,
    );
    if (!evaluated.passed) failedCount++;
    if (evaluated.evidenceItem) evidence.push(evaluated.evidenceItem);
    receiptInputs.push(evaluated.receiptInput);
  }

  const recorded = recordQaReceipts(plan.root, receiptInputs);
  const durationMs = Math.round(performance.now() - started);
  const ok = failedCount === 0;
  const payload = {
    ok,
    skipped: false,
    durationMs,
    ranTestFiles: testFiles,
    recorded,
    evidence,
    plan: serializePlan(plan, flags.summary),
  };

  if (flags.json) {
    out(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    const passedCount = recorded.length - failedCount;
    out(`qa run: ${passedCount}/${recorded.length} stories passed (${testFiles.length} test files, ${plan.summary.cached} cached skipped) in ${durationMs}ms\n`);
    for (const warning of plan.warnings) err(`warning: ${warning}\n`);
    for (const item of evidence) {
      out(`  ✗ ${item.storyId} — evidence: ${item.summaryPath}\n`);
    }
  }
  return ok ? 0 : 1;
}

/**
 * CLI handler for `vibestack qa <plan|run|record|status|clean>`.
 * Returns the process exit code (0 on success, 1 on failure/invalid usage).
 */
export async function runQaCommand(
  args: readonly string[],
  root = process.cwd(),
  io: QaCliIo = {},
): Promise<number> {
  const out = io.stdout ?? ((text: string) => { process.stdout.write(text); });
  const err = io.stderr ?? ((text: string) => { process.stderr.write(text); });
  const [subcommand, ...rest] = args;
  const wantsJson = args.includes("--json");
  const fail = (message: string): number => {
    if (wantsJson) out(`${JSON.stringify({ ok: false, error: message }, null, 2)}\n`);
    else err(`${message}\n`);
    return 1;
  };

  if (!subcommand || subcommand === "help" || subcommand === "--help" || subcommand === "-h") {
    out(`${QA_USAGE}\n`);
    return 0;
  }

  let flags: ParsedFlags;
  try {
    flags = parseFlags(rest);
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }

  const targetRoot = flags.positionals[0] ? path.resolve(root, flags.positionals[0]) : path.resolve(root);

  try {
    if (subcommand === "plan") {
      const plan = planQa(targetRoot, {
        changed: flags.changed,
        base: flags.base,
        story: flags.story,
        all: flags.all,
        noCache: flags.noCache,
        branch: flags.branch,
      });
      if (flags.json) {
        out(`${JSON.stringify({ ok: true, ...serializePlan(plan, flags.summary) }, null, 2)}\n`);
      } else {
        out(formatPlanText(plan, "qa plan", flags.summary));
      }
      return 0;
    }

    if (subcommand === "status") {
      const plan = planQa(targetRoot, { all: true, branch: flags.branch });
      const covered = plan.stories.filter((e) => e.story.coverage === "covered").length;
      const uncovered = plan.stories.length - covered;
      const payload = {
        ok: true,
        coverage: { covered, uncovered, total: plan.stories.length },
        ...serializePlan(plan, flags.summary),
      };
      if (flags.json) {
        out(`${JSON.stringify(payload, null, 2)}\n`);
      } else {
        out(formatPlanText(plan, `qa status (${covered}/${plan.stories.length} stories covered)`, flags.summary));
      }
      return 0;
    }

    if (subcommand === "clean") {
      const result = clearQaCache(targetRoot);
      if (flags.json) {
        out(`${JSON.stringify({ ok: true, ...result }, null, 2)}\n`);
      } else {
        out(result.removed ? `cleared QA cache: ${result.path}\n` : `QA cache already clean: ${result.path}\n`);
      }
      return 0;
    }

    if (subcommand === "record") {
      if (!flags.story?.trim()) {
        return fail("record requires --story <id-or-query>");
      }
      if (flags.status !== "pass" && flags.status !== "fail") {
        return fail("record requires --status <pass|fail>");
      }
      const stories = discoverStories(targetRoot);
      const matches = findStories(stories, flags.story);
      if (matches.length === 0) {
        return fail(`no story matched "${flags.story}"`);
      }
      if (matches.length > 1) {
        return fail(`multiple stories matched "${flags.story}": ${matches.map((m) => m.id).join(", ")}`);
      }
      const story = matches[0];
      const fp = computeStoryFingerprint(targetRoot, story);
      const receipt = recordQaReceipt(targetRoot, {
        storyId: story.id,
        fingerprint: fp.fingerprint,
        status: flags.status as QaReceiptStatus,
        ...(story.testFiles.length ? { testFiles: story.testFiles } : {}),
        ...(flags.evidence ? { evidenceDir: flags.evidence } : {}),
        ...(flags.note ? { note: flags.note } : {}),
        ...(flags.branch ? { branch: flags.branch } : {}),
      });
      if (flags.json) {
        out(`${JSON.stringify({ ok: true, story: formatStoryRef(story), receipt }, null, 2)}\n`);
      } else {
        out(`recorded [${receipt.status}] ${story.id} (${receipt.fingerprint.slice(0, 12)})\n`);
      }
      return 0;
    }

    if (subcommand === "run") {
      return await executeQaRun(targetRoot, flags, out, err);
    }

    return fail(`unknown qa command: ${subcommand}`);
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }
}
