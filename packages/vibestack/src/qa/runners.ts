import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { TargetLang } from "../config.ts";
import { findBin, isExecutableFile, localBin, onPath, resolveSafeGradlewPath, startAttached, stopAttached } from "../run.ts";
import { polyglotTestNames } from "../testing/check.ts";
import { parseJunitXml } from "../testing/junit.ts";
import { citationKey, fileCitations, findCodeBraceBlockEnd } from "../util.ts";
import { gradleTarget, type QaStory } from "./stories.ts";

export type QaRunnerId = "vitest" | "foundry" | "swift" | "gradle";

export interface QaAssertionResult {
  readonly fullName: string;
  readonly title: string;
  readonly ancestorTitles?: readonly string[];
  readonly location?: { readonly line: number; readonly column: number };
  readonly status: "passed" | "failed" | "skipped";
  readonly durationMs: number;
  readonly failureMessages: readonly string[];
}

export interface QaFileOutcome {
  readonly passed: boolean;
  readonly durationMs: number;
  readonly messages: readonly string[];
  readonly assertions: readonly QaAssertionResult[];
  readonly testResults?: ReadonlyMap<string, "pass" | "fail">;
}

export interface QaBatchRequest {
  readonly root: string;
  readonly ownerDir: string;
  readonly ownerRelPrefix: string;
  readonly testFiles: readonly string[];
  readonly storiesByFile: ReadonlyMap<string, readonly QaStory[]>;
  readonly specDir: string;
  readonly configPath?: string;
  readonly subProject?: string;
  readonly testNamePattern?: string;
}

export type QaBatchOutcome = {
  readonly runnerId: QaRunnerId;
  readonly exitCode: number;
  readonly reportSuccess?: boolean;
  readonly stdout: string;
  readonly stderr: string;
  readonly durationMs: number;
  readonly fileResults: ReadonlyMap<string, QaFileOutcome>;
  readonly remediation?: string;
} & ({ readonly timedOut?: never } | { readonly timedOut: boolean; readonly timeoutMs: number });

export interface QaRunner {
  readonly id: QaRunnerId;
  matchesFile(relFile: string, ownerLang?: TargetLang): boolean;
  runBatch(req: QaBatchRequest): Promise<QaBatchOutcome>;
}

export { parseJunitXml };

const SAFE_IDENT_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
const SAFE_SWIFT_FILTER_RE = /^[A-Za-z_][A-Za-z0-9_.]*$/;
const SAFE_GRADLE_FILTER_RE = /^[A-Za-z_][A-Za-z0-9_.$ ]*$/;
const MISSING_PREBUILD_ERROR_RE = /(?:Cannot find module|Failed to resolve import|ERR_MODULE_NOT_FOUND|ENOENT|Could not resolve)[^\n]*(?:(?:^|[/'"`\s])(?:gen|generated|dist\/test-web|dist)\/|theme\.css)/i;

function toPosix(rel: string): string {
  return rel.split(path.sep).join("/");
}

export function assertPathWithinRoot(root: string, relFile: string): string {
  if (!relFile || relFile.includes("\0") || path.isAbsolute(relFile)) {
    throw new Error(`QA test path must be relative to project root: ${relFile}`);
  }
  const canonicalRoot = fs.realpathSync(path.resolve(root));
  const abs = path.resolve(canonicalRoot, relFile);
  const rel = path.relative(canonicalRoot, abs);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error(`QA test path escapes project root: ${relFile}`);
  }
  if (fs.existsSync(abs)) {
    const realAbs = fs.realpathSync(abs);
    const realRel = path.relative(canonicalRoot, realAbs);
    if (!realRel || realRel.startsWith("..") || path.isAbsolute(realRel)) {
      throw new Error(`QA test path escapes project root via symlink: ${relFile}`);
    }
    return realAbs;
  }
  return abs;
}

export function detectMissingPrebuildRemediation(messages: readonly string[]): string | undefined {
  for (const msg of messages) {
    if (MISSING_PREBUILD_ERROR_RE.test(msg)) {
      return "Remediation: generated or built artifacts appear missing (e.g. gen/, generated/, dist/). Run `vibestack gen` / `pnpm gen` or `pnpm build` before `vibestack qa run`.";
    }
  }
  return undefined;
}

const MAX_VITEST_OUTPUT_CHARS = 64 * 1024;
export const DEFAULT_QA_TIMEOUT_MS = 300_000;

function qaSpawnLimits(): { readonly timeoutMs: number; readonly maxOutputChars: number } {
  const configuredTimeout = Number(process.env.VIBESTACK_QA_TIMEOUT_MS);
  const timeoutMs = Number.isInteger(configuredTimeout) && configuredTimeout > 0 && configuredTimeout <= 2_147_483_647
    ? configuredTimeout : DEFAULT_QA_TIMEOUT_MS;
  return { timeoutMs, maxOutputChars: MAX_VITEST_OUTPUT_CHARS };
}

interface SpawnResult {
  readonly exitCode: number;
  readonly timedOut: boolean;
  readonly stdout: string;
  readonly stderr: string;
}

async function spawnSafe(
  bin: string,
  args: readonly string[],
  cwd: string,
  extraEnv?: Readonly<Record<string, string>>,
  limits?: { readonly timeoutMs: number; readonly maxOutputChars: number },
): Promise<SpawnResult> {
  return await new Promise<SpawnResult>((resolve, reject) => {
    const env = { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0", ...extraEnv };
    const child = startAttached(bin, [...args], cwd, ["ignore", "pipe", "pipe"], env, "SIGKILL");
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timeoutTimer = limits && setTimeout(() => {
      timedOut = true;
      stopAttached(child);
    }, limits.timeoutMs);
    timeoutTimer?.unref();

    const append = (current: string, chunk: Buffer) => {
      const combined = current + chunk.toString("utf8");
      return limits ? combined.slice(-limits.maxOutputChars) : combined;
    };

    child.stdout?.on("data", (chunk: Buffer) => { stdout = append(stdout, chunk); });
    child.stderr?.on("data", (chunk: Buffer) => { stderr = append(stderr, chunk); });
    child.once("error", (error) => {
      clearTimeout(timeoutTimer);
      reject(error);
    });
    child.once("close", (code) => {
      clearTimeout(timeoutTimer);
      resolve({ exitCode: timedOut ? code || 124 : code ?? 1, timedOut, stdout, stderr });
    });
  });
}

function ownerRelativePath(relFile: string, ownerRelPrefix: string): string {
  const norm = relFile.replaceAll("\\", "/");
  return ownerRelPrefix && norm.startsWith(ownerRelPrefix) ? norm.slice(ownerRelPrefix.length) : norm;
}

function findToolchainBin(name: string, extraDirs: readonly string[]): string | undefined {
  const fromPath = onPath(name);
  if (fromPath) return fromPath;
  const exeName = process.platform === "win32" && !name.endsWith(".exe") ? `${name}.exe` : name;
  for (const dir of extraDirs) {
    const candidate = path.join(dir, exeName);
    if (isExecutableFile(candidate)) return candidate;
  }
  return undefined;
}

function envWithPrependedPath(binPath: string): Record<string, string> {
  const dir = path.dirname(binPath);
  const current = process.env.PATH ?? "";
  if (current.split(path.delimiter).includes(dir)) return {};
  return { PATH: current ? `${dir}${path.delimiter}${current}` : dir };
}

export function buildSwiftTestFilter(filters: readonly string[]): string | undefined {
  if (filters.length === 0) return undefined;
  if (filters.length === 1) return filters[0]!;
  return `(?:^|[./])(${filters.map((f) => f.replaceAll(".", "[./]")).join("|")})$`;
}

export function matchAssertionToTestName(assertion: QaAssertionResult, testName: string, file?: string): boolean {
  if (file && /\.(?:kt|java)$/.test(file)) return assertion.fullName.split(/[([]/, 1)[0] === testName;
  if (assertion.fullName === testName || assertion.title === testName) return true;
  const baseTitle = assertion.title.replace(/\(.*\)$/, "").split("[", 1)[0]!;
  if (baseTitle === testName) return true;
  if (assertion.fullName.endsWith(`::${testName}`) || assertion.fullName.endsWith(`.${testName}`) || assertion.fullName.endsWith(`/${testName}`)) {
    return true;
  }
  const baseFull = assertion.fullName.replace(/\(.*\)$/, "").split("[", 1)[0]!;
  return baseFull === testName || baseFull.endsWith(`::${testName}`) || baseFull.endsWith(`.${testName}`) || baseFull.endsWith(`/${testName}`);
}

interface PolyglotTestSpan {
  readonly name: string;
  readonly startLine: number;
  readonly endLine: number;
}

function readExistingLines(absFile: string): { text: string; lines: string[] } | undefined {
  if (!fs.existsSync(absFile)) return undefined;
  try {
    const text = fs.readFileSync(absFile, "utf8");
    return { text, lines: text.split(/\r?\n/) };
  } catch {
    return undefined;
  }
}

function parsePolyglotTestSpans(lines: readonly string[], runnerId: QaRunnerId): { spans: PolyglotTestSpan[]; isSkippable: (t: string) => boolean } {
  const spans: PolyglotTestSpan[] = [];
  if (runnerId === "foundry") {
    for (let i = 0; i < lines.length; i += 1) {
      const m = /^\s*function\s+((?:test|invariant)[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!);
      if (m) spans.push({ name: m[1]!, startLine: i + 1, endLine: findCodeBraceBlockEnd(lines, i, ".sol") });
    }
    return { spans, isSkippable: (t) => !t || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*") };
  }
  if (runnerId === "swift") {
    let currentClass = "";
    for (let i = 0; i < lines.length; i += 1) {
      const clsMatch = /^\s*(?:public\s+|internal\s+|final\s+)*class\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(lines[i]!);
      if (clsMatch) currentClass = clsMatch[1]!;
      const fnMatch = /^\s*(?:override\s+)?func\s+(test[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!);
      if (fnMatch) {
        spans.push({
          name: currentClass ? `${currentClass}.${fnMatch[1]!}` : fnMatch[1]!,
          startLine: i + 1,
          endLine: findCodeBraceBlockEnd(lines, i, ".swift"),
        });
      }
    }
    return { spans, isSkippable: isCStyleAnnotationSkippable };
  }
  return { spans, isSkippable: () => false };
}

/**
 * Map each selected story in a shared polyglot test file (`.t.sol`, `.swift`, `.kt`)
 * to the specific test functions citing that story or its rules for per-story pass/fail attribution.
 */
export function resolvePolyglotStoryTests(
  absFile: string,
  runnerId: QaRunnerId,
  selectedStories: readonly QaStory[],
  specDir = "spec",
): Map<string, string[]> | undefined {
  if (runnerId === "vitest" || selectedStories.length === 0) return undefined;
  const loaded = readExistingLines(absFile);
  if (!loaded) return undefined;
  const { text, lines } = loaded;
  const linesByStory = storyCitationLines(absFile, text, selectedStories, specDir);
  if (!linesByStory) return undefined;
  const result = new Map<string, string[]>();
  if (runnerId === "gradle") {
    const tests = polyglotTestNames(absFile, specDir);
    for (const [storyId, citeLines] of linesByStory) {
      const names = new Set(citeLines.flatMap((line) => tests.get(line) ?? []));
      if (names.size) result.set(storyId, [...names].sort());
    }
    return result.size ? result : undefined;
  }
  const { spans, isSkippable } = parsePolyglotTestSpans(lines, runnerId);
  if (spans.length === 0) return undefined;
  const spanByStart = new Map<number, PolyglotTestSpan>(spans.map((s) => [s.startLine, s]));

  for (const [storyId, citeLines] of linesByStory) {
    const names = new Set<string>();
    for (const citeLine of citeLines) {
      let matched = spanByStart.get(citeLine);
      if (!matched) {
        for (let ln = citeLine + 1; ln <= lines.length; ln += 1) {
          const candidate = spanByStart.get(ln);
          if (candidate) { matched = candidate; break; }
          if (!isSkippable(lines[ln - 1]!.trim())) break;
        }
      }
      if (!matched) {
        matched = spans.find((s) => s.startLine <= citeLine && citeLine <= s.endLine);
      }
      if (matched) names.add(matched.name);
    }
    if (names.size > 0) result.set(storyId, [...names].sort());
  }

  return result.size > 0 ? result : undefined;
}

export function assertionFailure(fullName: string, failures: readonly string[]): string {
  const detail = failures.join("\n").trim();
  return detail ? `${detail} (${fullName})` : fullName;
}

function summarizeAssertions(
  assertions: readonly QaAssertionResult[],
  fallbackPassed: boolean,
  fallbackDurationMs: number,
  fallbackMessage?: string,
): QaFileOutcome {
  if (assertions.length === 0) {
    return {
      passed: fallbackPassed,
      durationMs: fallbackDurationMs,
      messages: fallbackPassed ? [] : [fallbackMessage || "test run failed"],
      assertions: [],
    };
  }
  const messages: string[] = [];
  const testResults = new Map<string, "pass" | "fail">();
  let hasFailed = false;
  let durationMs = 0;
  for (const a of assertions) {
    durationMs += a.durationMs;
    if (a.status === "passed" || a.status === "failed") {
      const status = a.status === "passed" ? "pass" : "fail";
      testResults.set(a.fullName, status);
      testResults.set(a.title, status);
    }
    if (a.status === "failed") {
      hasFailed = true;
      messages.push(assertionFailure(a.fullName, a.failureMessages));
    }
  }
  const allSkipped = assertions.length > 0 && assertions.every((a) => a.status === "skipped");
  if (allSkipped) {
    messages.push(`all ${assertions.length} test(s) were skipped or not executed`);
  }
  const passed = !hasFailed && !allSkipped && fallbackPassed;
  if (!passed && messages.length === 0 && fallbackMessage) messages.push(fallbackMessage);
  return {
    passed,
    durationMs: durationMs || fallbackDurationMs,
    messages,
    assertions,
    ...(testResults.size > 0 ? { testResults } : {}),
  };
}

function storyCitationLines(
  absFile: string,
  text: string,
  selectedStories: readonly QaStory[],
  specDir: string,
): Map<string, number[]> | undefined {
  if (selectedStories.length === 0) return undefined;
  const rows = fileCitations(absFile, text, specDir);
  if (rows.length === 0) return undefined;

  const targetToStoryIds = new Map<string, string[]>();
  const add = (key: string, storyId: string) => {
    const list = targetToStoryIds.get(key);
    if (list) list.push(storyId);
    else targetToStoryIds.set(key, [storyId]);
  };
  for (const story of selectedStories) {
    for (const title of story.citationHeadings) add(`${story.spec}\0${title}`, story.id);
  }

  const linesByStory = new Map<string, number[]>();
  for (const story of selectedStories) linesByStory.set(story.id, []);
  for (const row of rows) {
    const matched = targetToStoryIds.get(citationKey(row));
    if (!matched?.length) continue;
    const colon = row.at.lastIndexOf(":");
    const lineNum = colon > 0 ? Number.parseInt(row.at.slice(colon + 1), 10) : NaN;
    if (!Number.isFinite(lineNum)) return undefined;
    for (const storyId of matched) linesByStory.get(storyId)!.push(lineNum);
  }
  return linesByStory;
}

function extractCitedTestNames(
  absFile: string,
  selectedStories: readonly QaStory[],
  specDir: string,
  options: {
    readonly allTests: (lines: readonly string[]) => Map<number, string>;
    readonly isSkippableBetween: (trimmed: string, lineNum: number) => boolean;
    readonly validateName: (name: string) => boolean;
  },
): string[] | undefined {
  if (selectedStories.length === 0) return undefined;
  const loaded = readExistingLines(absFile);
  if (!loaded) return undefined;
  const { text, lines } = loaded;
  const testAtLine = options.allTests(lines);
  if (testAtLine.size < 2) return undefined;

  const linesByStory = storyCitationLines(absFile, text, selectedStories, specDir);
  if (!linesByStory) return undefined;

  const selectedNames = new Set<string>();
  for (const citeLines of linesByStory.values()) {
    if (citeLines.length === 0) return undefined;
    let mappedForStory = false;
    for (const citeLine of citeLines) {
      let foundName = testAtLine.get(citeLine);
      if (!foundName) {
        for (let ln = citeLine + 1; ln <= lines.length; ln++) {
          const candidate = testAtLine.get(ln);
          if (candidate) {
            foundName = candidate;
            break;
          }
          if (!options.isSkippableBetween(lines[ln - 1]!.trim(), ln)) break;
        }
      }
      if (!foundName || !options.validateName(foundName)) return undefined;
      selectedNames.add(foundName);
      mappedForStory = true;
    }
    if (!mappedForStory) return undefined;
  }

  if (selectedNames.size === 0 || selectedNames.size >= testAtLine.size) return undefined;
  return [...selectedNames].sort();
}

function missingToolOutcome(runnerId: QaRunnerId, stderr: string, remediation: string): QaBatchOutcome {
  return { runnerId, exitCode: 127, stdout: "", stderr, durationMs: 0, fileResults: new Map(), remediation };
}

interface SpawnAccumulator {
  overallExit: number;
  anyTimedOut: boolean;
  readonly stdout: string[];
  readonly stderr: string[];
}

function recordSpawn(acc: SpawnAccumulator, res: SpawnResult): void {
  if (res.timedOut) acc.anyTimedOut = true;
  if (res.exitCode !== 0) acc.overallExit = res.exitCode;
  if (res.stdout) acc.stdout.push(res.stdout);
  if (res.stderr) acc.stderr.push(res.stderr);
}

function finalizeAccBatchOutcome(
  runnerId: QaRunnerId,
  acc: SpawnAccumulator,
  timeoutMs: number,
  started: number,
  fileResults: Map<string, QaFileOutcome>,
): QaBatchOutcome {
  const stdout = acc.stdout.join("\n");
  const stderr = acc.stderr.join("\n");
  const remediation = detectMissingPrebuildRemediation([stderr, stdout]);
  return {
    runnerId,
    exitCode: acc.overallExit,
    timedOut: acc.anyTimedOut,
    timeoutMs,
    stdout,
    stderr,
    durationMs: Math.round(performance.now() - started),
    fileResults,
    ...(remediation ? { remediation } : {}),
  };
}

function recordFoundryFileResult(
  parsed: ReadonlyMap<string, QaFileOutcome>,
  relFile: string,
  localRel: string,
  res: SpawnResult,
  durationMs: number,
  timeoutMs: number,
  fileResults: Map<string, QaFileOutcome>,
): void {
  const matched = parsed.get(localRel)
    ?? parsed.get(relFile)
    ?? [...parsed.entries()].find(([k]) => k.endsWith(`/${localRel}`))?.[1];
  if (matched && !res.timedOut) {
    fileResults.set(relFile, matched);
    return;
  }
  const fallbackMsg = res.timedOut ? `forge test timed out after ${timeoutMs}ms` : `${res.stderr}\n${res.stdout}`.trim().slice(-2000);
  fileResults.set(relFile, summarizeAssertions([], res.exitCode === 0 && !res.timedOut, durationMs, fallbackMsg));
}

async function runClassJunitRunner(
  runnerId: QaRunnerId,
  bin: string,
  args: readonly string[],
  req: QaBatchRequest,
  started: number,
  readXmlReports: () => readonly string[],
  exactClasses?: ReadonlyMap<string, string>,
): Promise<QaBatchOutcome> {
  const limits = qaSpawnLimits();
  const res = await spawnSafe(bin, args, req.ownerDir, undefined, limits);
  const durationMs = Math.round(performance.now() - started);
  const assertionsByFile = new Map<string, QaAssertionResult[]>(req.testFiles.map((f) => [f, []]));
  const classToFile = exactClasses ?? buildClassToFileMap(req.root, req.testFiles);
  for (const xml of readXmlReports()) {
    appendJunitClassAssertions(xml, req.testFiles, assertionsByFile, classToFile, !!exactClasses);
  }
  return finalizeClassJunitBatch(runnerId, req.testFiles, assertionsByFile, res, durationMs, limits.timeoutMs);
}

function finalizeClassJunitBatch(
  runnerId: QaRunnerId,
  testFiles: readonly string[],
  assertionsByFile: ReadonlyMap<string, QaAssertionResult[]>,
  res: SpawnResult,
  durationMs: number,
  timeoutMs: number,
): QaBatchOutcome {
  const fileResults = new Map<string, QaFileOutcome>();
  const fallbackMsg = res.timedOut
    ? `${runnerId} batch timed out`
    : `${res.stderr}\n${res.stdout}`.trim().slice(-2000);
  const failedCase = runnerId === "gradle" && res.exitCode === 1
    && [...assertionsByFile.values()].some((tests) => tests.some((entry) => entry.status === "failed"));
  for (const f of testFiles) {
    const list = assertionsByFile.get(f) ?? [];
    if (list.length > 0 || res.exitCode !== 0 || res.timedOut) {
      fileResults.set(f, summarizeAssertions(list, !res.timedOut && (res.exitCode === 0 || (failedCase && list.length > 0)), durationMs, fallbackMsg));
    }
  }
  const remediation = detectMissingPrebuildRemediation([res.stderr, res.stdout]);
  return {
    runnerId,
    exitCode: res.exitCode,
    timedOut: res.timedOut,
    timeoutMs,
    stdout: res.stdout,
    stderr: res.stderr,
    durationMs,
    fileResults,
    ...(remediation ? { remediation } : {}),
  };
}

function buildClassToFileMap(root: string, testFiles: readonly string[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const relFile of testFiles) {
    const loaded = readExistingLines(path.join(root, relFile));
    if (!loaded) continue;
    for (const line of loaded.lines) {
      const m = /^\s*(?:public\s+|internal\s+|private\s+|open\s+|final\s+)*(?:class|struct)\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(line);
      if (m && !map.has(m[1]!)) map.set(m[1]!, relFile);
    }
  }
  return map;
}

function appendJunitClassAssertions(
  xml: string,
  testFiles: readonly string[],
  assertionsByFile: Map<string, QaAssertionResult[]>,
  classToFile: ReadonlyMap<string, string>,
  exact: boolean,
): void {
  for (const tc of parseJunitXml(xml)) {
    const mapped = exact ? classToFile.get(tc.classname) : mapClassTestToRelFile(tc.classname, testFiles, classToFile);
    if (!mapped) continue;
    assertionsByFile.get(mapped)!.push({
      fullName: tc.classname ? `${tc.classname}.${tc.name}` : tc.name,
      title: tc.name,
      status: tc.status,
      durationMs: tc.durationMs,
      failureMessages: tc.failureMessages,
    });
  }
}

function extractLineRegexTestNames(
  absFile: string,
  stories: readonly QaStory[],
  specDir: string,
  pattern: RegExp,
  isSkippableBetween: (trimmed: string) => boolean,
): string[] | undefined {
  return extractCitedTestNames(absFile, stories, specDir, {
    allTests: (lines) => {
      const map = new Map<number, string>();
      for (let i = 0; i < lines.length; i++) {
        const m = pattern.exec(lines[i]!);
        if (m) map.set(i + 1, m[1]!);
      }
      return map;
    },
    isSkippableBetween,
    validateName: (n) => SAFE_IDENT_RE.test(n),
  });
}

// ---------------------------------------------------------------------------
// 1. Vitest Runner
// ---------------------------------------------------------------------------

interface VitestJsonAssertionResult {
  location?: QaAssertionResult["location"];
  ancestorTitles?: string[];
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

const JS_TEST_EXT_RE = /\.(?:[cm]?[jt]sx?|vibex?)$/;

export const vitestRunner: QaRunner = {
  id: "vitest",
  matchesFile(relFile: string, ownerLang?: TargetLang): boolean {
    if (JS_TEST_EXT_RE.test(relFile)) return true;
    return ownerLang === "ts" || ownerLang === "vibelang";
  },
  async runBatch(req: QaBatchRequest): Promise<QaBatchOutcome> {
    for (const relFile of req.testFiles) assertPathWithinRoot(req.root, relFile);
    const configPath = req.configPath
      ? assertPathWithinRoot(req.root, toPosix(path.relative(req.root, req.configPath)))
      : undefined;
    const vitestBin = localBin("vitest", req.ownerDir) ?? findBin("vitest", req.root);
    if (!vitestBin) {
      throw new Error("vitest is not installed; run pnpm install");
    }

    const reportDir = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-qa-vitest-"));
    const reportFile = path.join(reportDir, "report.json");
    const started = performance.now();
    const pkgRelFiles = req.testFiles.map((file) => ownerRelativePath(file, req.ownerRelPrefix));

    const args = [
      "run",
      ...(configPath ? ["-c", configPath] : []),
      ...(req.subProject ? ["--project", req.subProject] : []),
      ...(req.testNamePattern ? ["-t", req.testNamePattern] : []),
      "--includeTaskLocation",
      "--reporter=json",
      "--outputFile",
      reportFile,
      ...pkgRelFiles,
    ];

    try {
      const limits = qaSpawnLimits();
      const timeoutMs = limits.timeoutMs;
      const bins = [...new Set([req.ownerDir, req.root])].map((dir) => path.join(dir, "node_modules/.bin"));
      const env = { PATH: [...bins, process.env.PATH].filter(Boolean).join(path.delimiter) };
      const result = await spawnSafe(vitestBin, args, req.ownerDir, env, limits);
      const durationMs = Math.round(performance.now() - started);
      const fileResults = new Map<string, QaFileOutcome>();
      const realRoot = fs.realpathSync(req.root);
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
            const assertions: QaAssertionResult[] = [];
            for (const assertion of item.assertionResults ?? []) {
              const fullName = assertion.fullName || assertion.title || "test";
              const title = assertion.title || fullName;
              const rawStatus = assertion.status || "failed";
              const status: "passed" | "failed" | "skipped" =
                rawStatus === "passed" ? "passed" : rawStatus === "skipped" || rawStatus === "pending" || rawStatus === "todo" ? "skipped" : "failed";
              const dur = typeof assertion.duration === "number" && Number.isFinite(assertion.duration)
                ? Math.max(0, assertion.duration)
                : 0;
              const failures = assertion.failureMessages ?? [];
              assertions.push({
                fullName, title, status, durationMs: dur, failureMessages: failures,
                ancestorTitles: assertion.ancestorTitles, location: assertion.location,
              });
              if (status === "failed") {
                messages.push(assertionFailure(fullName, failures));
              }
            }
            const fileDurationMs =
              typeof item.startTime === "number"
              && typeof item.endTime === "number"
              && Number.isFinite(item.endTime - item.startTime)
                ? Math.max(0, Math.round(item.endTime - item.startTime))
                : Math.max(0, Math.round(assertions.reduce((sum, a) => sum + a.durationMs, 0)));
            const allSkipped = assertions.every((assertion) => assertion.status === "skipped");
            if (allSkipped && item.status === "passed") {
              messages.push(`all ${assertions.length} test(s) were skipped or not executed (${key})`);
            }
            if (result.timedOut) messages.push(`vitest batch timed out after ${timeoutMs}ms (${key})`);
            fileResults.set(key, {
              passed: item.status === "passed" && !allSkipped && !result.timedOut,
              durationMs: fileDurationMs,
              messages,
              assertions,
            });
          }
        } catch {
          // Fall back to process exit code below.
        }
      }

      const allMsgs = [...fileResults.values()].flatMap((r) => r.messages);
      const remediation = detectMissingPrebuildRemediation([...allMsgs, result.stderr, result.stdout]);
      return {
        runnerId: "vitest",
        exitCode: result.exitCode,
        timedOut: result.timedOut,
        timeoutMs,
        ...(reportSuccess !== undefined ? { reportSuccess } : {}),
        stdout: result.stdout,
        stderr: result.stderr,
        durationMs,
        fileResults,
        ...(remediation ? { remediation } : {}),
      };
    } finally {
      fs.rmSync(reportDir, { recursive: true, force: true });
    }
  },
};

// ---------------------------------------------------------------------------
// 2. Foundry Runner (`forge test --json`)
// ---------------------------------------------------------------------------

interface FoundryDurationObj {
  secs?: number;
  nanos?: number;
}

interface FoundryTestCaseJson {
  status?: string;
  reason?: string | null;
  duration?: FoundryDurationObj | string | number;
  decoded_logs?: string[];
}

interface FoundryContractResultJson {
  duration?: FoundryDurationObj | string | number;
  test_results?: Record<string, FoundryTestCaseJson>;
}

function parseFoundryDurationMs(raw: FoundryDurationObj | string | number | undefined): number {
  if (typeof raw === "number" && Number.isFinite(raw)) return Math.max(0, Math.round(raw));
  if (raw && typeof raw === "object") {
    const secs = typeof raw.secs === "number" ? raw.secs : 0;
    const nanos = typeof raw.nanos === "number" ? raw.nanos : 0;
    return Math.max(0, Math.round(secs * 1000 + nanos / 1_000_000));
  }
  if (typeof raw === "string") {
    const m = /^([0-9.]+)\s*(ns|µs|us|ms|s)$/i.exec(raw.trim());
    if (m) {
      const val = Number.parseFloat(m[1]!);
      const unit = m[2]!.toLowerCase();
      if (unit === "s") return Math.round(val * 1000);
      if (unit === "ms") return Math.round(val);
      if (unit === "us" || unit === "µs") return Math.round(val / 1000);
      if (unit === "ns") return Math.round(val / 1_000_000);
    }
  }
  return 0;
}

/** The balanced `{...}` starting at `start`, honouring strings, or undefined when it never closes. */
function jsonObjectAt(text: string, start: number): string | undefined {
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i]!;
    if (inString) {
      if (ch === "\\") i++;
      else if (ch === '"') inString = false;
    } else if (ch === '"') inString = true;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return text.slice(start, i + 1);
  }
  return undefined;
}

/** Parse `forge test --json` output into per-contract-path QA outcomes. */
export function parseFoundryTestJson(stdout: string): Map<string, QaFileOutcome> {
  const out = new Map<string, QaFileOutcome>();
  // Forge output can carry JSON log lines before the report and plain text after it,
  // so try each line-start `{` as a balanced object and keep the one holding test_results.
  let parsed: Record<string, FoundryContractResultJson> | undefined;
  for (const match of stdout.matchAll(/^\s*(\{)/gm)) {
    const candidate = jsonObjectAt(stdout, match.index + match[0].length - 1);
    if (!candidate) continue;
    try {
      const value = JSON.parse(candidate) as Record<string, FoundryContractResultJson>;
      if (Object.values(value).some((entry) => entry && typeof entry === "object" && entry.test_results)) {
        parsed = value;
        break;
      }
      parsed ??= value;
    } catch { /* not this object */ }
  }
  if (!parsed) return out;

  const byFile = new Map<string, { assertions: QaAssertionResult[]; durationMs: number }>();
  for (const [contractKey, contractRes] of Object.entries(parsed)) {
    if (!contractRes || typeof contractRes !== "object" || !contractRes.test_results) continue;
    const colon = contractKey.lastIndexOf(":");
    const rawFile = (colon > 0 ? contractKey.slice(0, colon) : contractKey).replaceAll("\\", "/").replace(/^\.\//, "");
    const contractName = colon > 0 ? contractKey.slice(colon + 1) : contractKey;
    const bucket = byFile.get(rawFile) ?? { assertions: [], durationMs: 0 };
    bucket.durationMs += parseFoundryDurationMs(contractRes.duration);

    for (const [testSig, tc] of Object.entries(contractRes.test_results)) {
      const rawStatus = (tc.status ?? "").toLowerCase();
      const status: "passed" | "failed" | "skipped" =
        rawStatus === "success" ? "passed" : rawStatus === "skipped" ? "skipped" : "failed";
      const dur = parseFoundryDurationMs(tc.duration);
      const failureMessages: string[] = [];
      if (status === "failed") {
        const parts: string[] = [];
        if (tc.reason) parts.push(tc.reason);
        if (tc.decoded_logs?.length) parts.push(tc.decoded_logs.join("\n"));
        failureMessages.push(parts.join("\n") || `${contractName}::${testSig} failed`);
      }
      bucket.assertions.push({
        fullName: `${contractName}::${testSig}`,
        title: testSig,
        status,
        durationMs: dur,
        failureMessages,
      });
    }
    byFile.set(rawFile, bucket);
  }

  for (const [file, bucket] of byFile) {
    out.set(file, summarizeAssertions(bucket.assertions, true, bucket.durationMs));
  }
  return out;
}

function resolveSoliditySurgicalFunctions(absFile: string, stories: readonly QaStory[], specDir: string): string[] | undefined {
  return extractLineRegexTestNames(
    absFile,
    stories,
    specDir,
    /^\s*function\s+((?:test|invariant)[A-Za-z0-9_]*)\s*\(/,
    (t) => !t || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*"),
  );
}

export const foundryRunner: QaRunner = {
  id: "foundry",
  matchesFile(relFile: string, ownerLang?: TargetLang): boolean {
    if (relFile.endsWith(".t.sol")) return true;
    return ownerLang === "solidity";
  },
  async runBatch(req: QaBatchRequest): Promise<QaBatchOutcome> {
    for (const relFile of req.testFiles) assertPathWithinRoot(req.root, relFile);
    const forgeBin = findToolchainBin("forge", [path.join(os.homedir(), ".foundry", "bin")]);
    if (!forgeBin) {
      return missingToolOutcome(
        "foundry",
        "forge binary not found on PATH or in ~/.foundry/bin",
        "Install Foundry (forge) via foundryup before running Solidity QA tests.",
      );
    }
    const forgePathEnv = envWithPrependedPath(forgeBin);

    const started = performance.now();
    const fileResults = new Map<string, QaFileOutcome>();
    const limits = qaSpawnLimits();
    const acc: SpawnAccumulator = { overallExit: 0, anyTimedOut: false, stdout: [], stderr: [] };

    const wholeFiles: { relFile: string; localRel: string }[] = [];
    const surgicalFiles: { relFile: string; localRel: string; fns: string[] }[] = [];
    for (const relFile of req.testFiles) {
      const localRel = ownerRelativePath(relFile, req.ownerRelPrefix);
      const fns = resolveSoliditySurgicalFunctions(
        path.join(req.root, relFile),
        req.storiesByFile.get(relFile) ?? [],
        req.specDir,
      );
      if (fns?.length) surgicalFiles.push({ relFile, localRel, fns });
      else wholeFiles.push({ relFile, localRel });
    }

    if (wholeFiles.length > 0) {
      const pathPattern = wholeFiles.length === 1
        ? wholeFiles[0]!.localRel
        : `^(?:${wholeFiles.map((f) => f.localRel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})$`;
      const args = ["test", "--json", "--match-path", pathPattern];
      const batchStart = performance.now();
      const res = await spawnSafe(forgeBin, args, req.ownerDir, forgePathEnv, limits);
      const batchDur = Math.round(performance.now() - batchStart);
      recordSpawn(acc, res);
      const parsed = parseFoundryTestJson(res.stdout);
      for (const { relFile, localRel } of wholeFiles) {
        recordFoundryFileResult(parsed, relFile, localRel, res, batchDur, limits.timeoutMs, fileResults);
      }
    }

    for (const { relFile, localRel, fns } of surgicalFiles) {
      const args = [
        "test",
        "--json",
        "--match-path",
        localRel,
        "--match-test",
        `^(?:${fns.join("|")})$`,
      ];
      const fileStart = performance.now();
      const res = await spawnSafe(forgeBin, args, req.ownerDir, forgePathEnv, limits);
      const fileDur = Math.round(performance.now() - fileStart);
      recordSpawn(acc, res);
      const parsed = parseFoundryTestJson(res.stdout);
      recordFoundryFileResult(parsed, relFile, localRel, res, fileDur, limits.timeoutMs, fileResults);
    }

    return finalizeAccBatchOutcome("foundry", acc, limits.timeoutMs, started, fileResults);
  },
};

// ---------------------------------------------------------------------------
// 3. Swift Runner (`swift test --xunit-output`)
// ---------------------------------------------------------------------------

const isCStyleAnnotationSkippable = (t: string): boolean =>
  !t || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*") || t.startsWith("@");

function resolveSwiftSurgicalFilters(absFile: string, stories: readonly QaStory[], specDir: string): string[] | undefined {
  return extractCitedTestNames(absFile, stories, specDir, {
    allTests: (lines) => {
      const map = new Map<number, string>();
      let currentClass = "";
      for (let i = 0; i < lines.length; i++) {
        const clsMatch = /^\s*(?:public\s+|internal\s+|final\s+)*class\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(lines[i]!);
        if (clsMatch) currentClass = clsMatch[1]!;
        const fnMatch = /^\s*(?:override\s+)?func\s+(test[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!);
        if (fnMatch) {
          map.set(i + 1, currentClass ? `${currentClass}.${fnMatch[1]!}` : fnMatch[1]!);
        }
      }
      return map;
    },
    isSkippableBetween: isCStyleAnnotationSkippable,
    validateName: (n) => SAFE_SWIFT_FILTER_RE.test(n),
  });
}

function mapClassTestToRelFile(
  classname: string,
  testFiles: readonly string[],
  classToFile?: ReadonlyMap<string, string>,
): string | undefined {
  const simpleClass = classname.split(".").at(-1) ?? classname;
  if (simpleClass) {
    const byDecl = classToFile?.get(simpleClass);
    if (byDecl) return byDecl;
    const exact = testFiles.find((f) => path.basename(f, path.extname(f)) === simpleClass);
    if (exact) return exact;
  }
  return testFiles.length === 1 ? testFiles[0] : undefined;
}

export const swiftRunner: QaRunner = {
  id: "swift",
  matchesFile(relFile: string, ownerLang?: TargetLang): boolean {
    if (/Tests?\.swift$/.test(relFile)) return true;
    return ownerLang === "swift";
  },
  async runBatch(req: QaBatchRequest): Promise<QaBatchOutcome> {
    for (const relFile of req.testFiles) assertPathWithinRoot(req.root, relFile);
    const swiftBin = onPath("swift");
    if (!swiftBin) {
      return missingToolOutcome(
        "swift",
        "swift binary not found on PATH",
        "Install Swift toolchain before running Swift QA tests.",
      );
    }

    const reportDir = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-qa-swift-"));
    const reportFile = path.join(reportDir, "xunit.xml");
    const started = performance.now();

    try {
      const filters: string[] = [];
      let allSurgical = true;
      for (const relFile of req.testFiles) {
        const fns = resolveSwiftSurgicalFilters(
          path.join(req.root, relFile),
          req.storiesByFile.get(relFile) ?? [],
          req.specDir,
        );
        if (fns?.length) filters.push(...fns);
        else allSurgical = false;
      }

      const swiftFilter = allSurgical ? buildSwiftTestFilter(filters) : undefined;
      const args = [
        "test",
        "--xunit-output",
        reportFile,
        ...(swiftFilter ? ["--filter", swiftFilter] : []),
      ];
      return await runClassJunitRunner("swift", swiftBin, args, req, started, () =>
        fs.existsSync(reportFile) ? [fs.readFileSync(reportFile, "utf8")] : []);
    } finally {
      fs.rmSync(reportDir, { recursive: true, force: true });
    }
  },
};

// ---------------------------------------------------------------------------
// 4. Gradle Runner (`./gradlew test --tests <fqcn>`)
// ---------------------------------------------------------------------------

function gradleReports(root: string, dir: string) {
  if (!fs.existsSync(dir)) return [];
  assertPathWithinRoot(root, path.relative(root, dir));
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /^TEST-.*\.xml$/.test(entry.name))
    .map((entry) => path.join(dir, entry.name)).sort();
}

export function gradleTestTask(req: QaBatchRequest) {
  const first = req.testFiles[0];
  const target = first && gradleTarget(req.root, first);
  if (!target || target.dir !== req.ownerDir) throw new Error("No matching Gradle project for this test batch");
  const classes = new Map<string, string>();
  const filters = new Set<string>();
  for (const file of req.testFiles) {
    if (file !== first && gradleTarget(req.root, file)?.moduleDir !== target.moduleDir) throw new Error("Mixed Gradle test modules");
    const stories = req.storiesByFile.get(file) ?? [];
    const methods = resolvePolyglotStoryTests(path.join(req.root, file), "gradle", stories, req.specDir);
    if (!methods?.size) return { missing: file };
    for (const names of methods.values()) {
      for (const name of names) {
        const cls = name.slice(0, name.lastIndexOf("."));
        if (!SAFE_GRADLE_FILTER_RE.test(cls) || (classes.has(cls) && classes.get(cls) !== file)) {
          throw new Error("Ambiguous or invalid Gradle test class: " + cls);
        }
        classes.set(cls, file);
        filters.add(SAFE_GRADLE_FILTER_RE.test(name) ? name : cls);
      }
    }
  }
  const args = [target.task, "--rerun", ...[...filters].flatMap((filter) => ["--tests", filter])];
  return { args, classes, reportDir: target.reportDir };
}

export const gradleRunner: QaRunner = {
  id: "gradle",
  matchesFile(relFile: string, ownerLang?: TargetLang): boolean {
    if (/Tests?\.(?:kt|java)$/.test(relFile)) return true;
    return ownerLang === "kotlin";
  },
  async runBatch(req: QaBatchRequest): Promise<QaBatchOutcome> {
    for (const relFile of req.testFiles) assertPathWithinRoot(req.root, relFile);
    if (req.testFiles.some((file) => /(?:^|\/)src\/androidTest\//.test(file))) {
      return missingToolOutcome(
        "gradle",
        "Android instrumentation needs a connected device and a consuming Android host.",
        "Run the connectedAndroidTest task on a device from the Android host. JVM unit tests cannot verify instrumentation journeys.",
      );
    }
    const gradlew = resolveSafeGradlewPath(req.root, req.ownerDir);
    const gradleBin = gradlew ?? onPath("gradle");
    if (!gradleBin) {
      return missingToolOutcome(
        "gradle",
        `gradlew not found in ${req.ownerDir} and gradle not found on PATH`,
        "Ensure an executable ./gradlew wrapper exists inside the Gradle project directory or install gradle on PATH.",
      );
    }

    const task = gradleTestTask(req);
    if ("missing" in task) return missingToolOutcome("gradle", "No active Gradle test in " + task.missing, "Cite an active @Test method.");
    const { args, classes, reportDir } = task;
    const xmlFiles = () => gradleReports(req.root, reportDir);
    const before = new Map(xmlFiles().map((file) => [file, fs.statSync(file, { bigint: true }).ctimeNs]));
    return await runClassJunitRunner("gradle", gradleBin, [...args, "--continue"], req, performance.now(), () => xmlFiles()
      .filter((file) => before.get(file) !== fs.statSync(file, { bigint: true }).ctimeNs)
      .map((file) => fs.readFileSync(file, "utf8")), classes);
  },
};

// ---------------------------------------------------------------------------
// Runner Registry & Selection
// ---------------------------------------------------------------------------

export const QA_RUNNERS: readonly QaRunner[] = [
  foundryRunner,
  swiftRunner,
  gradleRunner,
  vitestRunner,
];

export function selectQaRunner(relFile: string, ownerLang?: TargetLang): QaRunner {
  const normalized = relFile.replaceAll("\\", "/");
  for (const runner of QA_RUNNERS) {
    if (runner.matchesFile(normalized, undefined)) return runner;
  }
  if (ownerLang) {
    for (const runner of QA_RUNNERS) {
      if (runner.matchesFile(normalized, ownerLang)) return runner;
    }
  }
  return vitestRunner;
}
