import fs from "node:fs";
import path from "node:path";
import type { TargetLang } from "./config.ts";

export interface PolyglotLintIssue {
  readonly rule: string;
  readonly file: string;
  readonly line: number;
  readonly message: string;
}

export interface PolyglotLintResult {
  readonly ok: boolean;
  readonly issues: readonly PolyglotLintIssue[];
  readonly summary: string;
}

const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  "target",
  ".venv",
  "venv",
  "__pycache__",
  ".pytest_cache",
  ".ruff_cache",
  ".mypy_cache",
  "dist",
  "build",
  "out",
  "cache",
  "broadcast",
  ".anchor",
  "test-ledger",
  ".cache",
  ".spec-cache",
  ".turbo",
  ".studio",
  "gen",
]);

const SOLIDITY_SKIP_DIRS = new Set(["lib"]);
const MAX_FUNCTION_LINES = 250;
const WARN_COMMENT_RE = /\b(?:TODO|FIXME|LEGACY|DEPRECATED)\b(?!\s*!)/i;
const REASON_SUFFIX_RE = /--\s*\S/;

function walkFiles(
  baseDir: string,
  ext: string,
  relBase = "",
  out: string[] = [],
  extraSkipDirs?: ReadonlySet<string>,
): string[] {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(baseDir, { withFileTypes: true });
  } catch {
    return out;
  }
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || extraSkipDirs?.has(entry.name) || entry.name.startsWith(".")) continue;
      walkFiles(
        path.join(baseDir, entry.name),
        ext,
        relBase ? `${relBase}/${entry.name}` : entry.name,
        out,
        extraSkipDirs,
      );
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      out.push(relBase ? `${relBase}/${entry.name}` : entry.name);
    }
  }
  return out;
}

function summarize(lang: TargetLang, issues: readonly PolyglotLintIssue[]): PolyglotLintResult {
  if (issues.length === 0) {
    return { ok: true, issues, summary: `polyglot policy checks passed (${lang})` };
  }
  return {
    ok: false,
    issues,
    summary: `polyglot policy checks found ${issues.length} issue${issues.length === 1 ? "" : "s"} (${lang})`,
  };
}

function sortIssues(issues: PolyglotLintIssue[]): void {
  issues.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeCompare(b.rule));
}

function hasLineCommentMatch(comments: ReadonlyMap<number, string[]>, line: number, re: RegExp, lookback = 1): boolean {
  for (let delta = 0; delta <= lookback; delta += 1) {
    const list = comments.get(line - delta);
    if (list?.some((c) => re.test(c))) return true;
  }
  return false;
}

interface CStyleTokenized {
  readonly codeLines: string[];
  readonly commentLines: Map<number, string[]>;
  readonly rawLines: string[];
}

function tokenizeCStyle(source: string, interpolation?: "swift" | "kotlin"): CStyleTokenized {
  const rawLines = source.split(/\r?\n/);
  const codeLines: string[] = [];
  const commentLines = new Map<number, string[]>();
  const addComment = (lineNo: number, text: string) => {
    const list = commentLines.get(lineNo) ?? [];
    list.push(text);
    commentLines.set(lineNo, list);
  };
  let inBlock = false;
  let inTriple = false;
  // String interpolation is code, not string text: Swift \( ... ) and Kotlin ${ ... }
  // frames, innermost last, so policy rules see force unwraps and calls inside them.
  const interp: { depth: number; triple: boolean; open: "(" | "{"; close: ")" | "}" }[] = [];
  for (let idx = 0; idx < rawLines.length; idx += 1) {
    const lineNo = idx + 1;
    const raw = rawLines[idx]!;
    let out = "";
    let quote: '"' | "'" | undefined;
    let escaped = false;
    let blockStart = inBlock ? 0 : -1;

    for (let i = 0; i < raw.length; i += 1) {
      const ch = raw[i]!;
      const next = raw[i + 1];
      if (inBlock) {
        if (ch === "*" && next === "/") {
          addComment(lineNo, raw.slice(blockStart, i + 2));
          inBlock = false;
          blockStart = -1;
          i += 1;
          out += " ";
        }
        continue;
      }
      if (inTriple) {
        if ((interpolation === "swift" && ch === "\\" && next === "(")
          || (interpolation === "kotlin" && ch === "$" && next === "{")) {
          interp.push(interpolation === "swift" ? { depth: 1, triple: true, open: "(", close: ")" } : { depth: 1, triple: true, open: "{", close: "}" });
          inTriple = false;
          out += " ";
          i += 1;
          continue;
        }
        if (ch === '"' && next === '"' && raw[i + 2] === '"') {
          inTriple = false;
          i += 2;
        }
        continue;
      }
      if (quote) {
        if (escaped) { escaped = false; continue; }
        if (quote === '"' && ((interpolation === "swift" && ch === "\\" && next === "(")
          || (interpolation === "kotlin" && ch === "$" && next === "{"))) {
          interp.push(interpolation === "swift" ? { depth: 1, triple: false, open: "(", close: ")" } : { depth: 1, triple: false, open: "{", close: "}" });
          quote = undefined;
          out += " ";
          i += 1;
          continue;
        }
        if (ch === "\\") { escaped = true; continue; }
        if (ch === quote) quote = undefined;
        continue;
      }
      const frame = interp[interp.length - 1];
      if (frame && (ch === frame.open || ch === frame.close)) {
        frame.depth += ch === frame.open ? 1 : -1;
        if (frame.depth === 0) {
          interp.pop();
          if (frame.triple) inTriple = true;
          else quote = '"';
          out += " ";
          continue;
        }
      }
      if (ch === "/" && next === "/") {
        addComment(lineNo, raw.slice(i));
        break;
      }
      if (ch === "/" && next === "*") {
        inBlock = true;
        blockStart = i;
        i += 1;
        out += " ";
        continue;
      }
      if (ch === '"' && next === '"' && raw[i + 2] === '"') {
        inTriple = true;
        i += 2;
        out += " ";
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        out += " ";
        continue;
      }
      out += ch;
    }
    if (inBlock && blockStart >= 0) {
      addComment(lineNo, raw.slice(blockStart));
    }
    codeLines.push(out);
  }
  return { codeLines, commentLines, rawLines };
}

function checkCStyleFunctionLengths(
  codeLines: readonly string[],
  fnHeaderRe: RegExp,
  rule: string,
  rel: string,
  issues: PolyglotLintIssue[],
): void {
  for (let i = 0; i < codeLines.length; i += 1) {
    const m = fnHeaderRe.exec(codeLines[i]!);
    if (!m) continue;
    const fnName = m[1] ?? "anonymous";
    let depth = 0;
    let opened = false;
    let nonEmpty = 0;
    for (let j = i; j < codeLines.length; j += 1) {
      const line = codeLines[j]!;
      if (line.trim().length > 0) nonEmpty += 1;
      for (const ch of line) {
        if (ch === "{") { depth += 1; opened = true; }
        else if (ch === "}") depth -= 1;
      }
      if (opened && depth <= 0) {
        if (nonEmpty > MAX_FUNCTION_LINES) {
          issues.push({
            rule,
            file: rel,
            line: i + 1,
            message: `function '${fnName}' exceeds ${MAX_FUNCTION_LINES} lines`,
          });
        }
        break;
      }
      if (!opened && line.includes(";")) break;
    }
  }
}

interface CStyleCommentRules {
  readonly warnRule: string;
  readonly commentRule: string;
  readonly disableRule: string;
  readonly allowedRe: RegExp;
  readonly disableRe: RegExp;
  readonly forbiddenDisableRe: RegExp;
  readonly strayMessage: string;
  readonly allowParenSingleRule?: boolean;
}

function checkCStyleComments(
  commentLines: ReadonlyMap<number, string[]>,
  rel: string,
  cfg: CStyleCommentRules,
  issues: PolyglotLintIssue[],
): void {
  for (const [lineNo, list] of commentLines) {
    for (const c of list) {
      if (WARN_COMMENT_RE.test(c)) {
        issues.push({ rule: cfg.warnRule, file: rel, line: lineNo, message: "TODO/FIXME/LEGACY/DEPRECATED comments are forbidden" });
        continue;
      }
      const dm = cfg.disableRe.exec(c);
      if (dm) {
        const directive = dm[1]!;
        const rest = (dm[2] ?? "").trim();
        const beforeReason = rest.split("--", 1)[0]!.trim();
        const isNativeParenRule = Boolean(cfg.allowParenSingleRule && /^\([A-Za-z0-9_-]+\)$/.test(rest));
        if (!/[A-Za-z0-9_-]+/.test(beforeReason)) {
          issues.push({ rule: cfg.disableRule, file: rel, line: lineNo, message: `bare '${directive}' without specific rule ID and '-- <reason>' is forbidden` });
        } else if (cfg.forbiddenDisableRe.test(beforeReason)) {
          issues.push({ rule: cfg.disableRule, file: rel, line: lineNo, message: `disabling safety/security rule in '${directive}' is forbidden` });
        } else if (!isNativeParenRule && !REASON_SUFFIX_RE.test(rest)) {
          issues.push({ rule: cfg.disableRule, file: rel, line: lineNo, message: `'${directive}' requires an explicit '-- <reason>'` });
        }
        continue;
      }
      if (!cfg.allowedRe.test(c)) {
        issues.push({ rule: cfg.commentRule, file: rel, line: lineNo, message: cfg.strayMessage });
      }
    }
  }
}

function collectTypedSecretVars(codeLines: readonly string[], declRe: RegExp): Set<string> {
  const secretVars = new Set<string>();
  for (const line of codeLines) {
    const m = declRe.exec(line);
    if (m) secretVars.add(m[1]!);
    const p = /\b([A-Za-z_]\w*)\s*:\s*Secret\w*/.exec(line);
    if (p) secretVars.add(p[1]!);
  }
  return secretVars;
}

function checkSecretLogLine(
  secretVars: ReadonlySet<string>,
  line: string,
  raw: string,
  logRe: RegExp,
  rule: string,
  rel: string,
  lineNo: number,
  issues: PolyglotLintIssue[],
): void {
  if (secretVars.size === 0 || !logRe.test(line)) return;
  for (const v of secretVars) {
    if (new RegExp(`\\b${v}\\b`).test(raw)) {
      issues.push({ rule, file: rel, line: lineNo, message: `secret value '${v}' must not be logged or printed` });
      return;
    }
  }
}

function lintSimpleOwner(
  ownerDir: string,
  lang: TargetLang,
  ext: string,
  lintFile: (rel: string, source: string, issues: PolyglotLintIssue[]) => void,
): PolyglotLintResult {
  const files = walkFiles(ownerDir, ext);
  if (files.length === 0) return summarize(lang, []);
  const issues: PolyglotLintIssue[] = [];
  for (const rel of files) {
    lintFile(rel, fs.readFileSync(path.join(ownerDir, rel), "utf8"), issues);
  }
  sortIssues(issues);
  return summarize(lang, issues);
}

const SOL_COMMENT_RULES: CStyleCommentRules = {
  warnRule: "solidity/hygiene",
  commentRule: "solidity/comments",
  disableRule: "solidity/disable-directives",
  allowedRe: /^(?:\/\/\/|\/\*\*|\s*\*|\/\/\s*(?:SPDX-License-Identifier\s*:|[A-Za-z0-9_./-]+\.md\b|spec\/|@audit\b|--\s*\S))/i,
  disableRe: /\b(forge-lint\s*:\s*disable[^\s(]*|slither-disable[^\s]*)\b(.*)$/i,
  forbiddenDisableRe: /\b(?:reentrancy-eth|arbitrary-send-eth|suicidal|controlled-delegatecall|tx-origin|unchecked-lowlevel)\b/i,
  strayMessage: "stray comment is forbidden; only SPDX, NatSpec, spec citations, @audit, and governed directives are allowed",
  allowParenSingleRule: true,
};
const SOL_PRIVKEY_ASSIGN_RE = /\b(?:key|priv|private_?key|secret|signer)\w*\s*=\s*0x[0-9a-fA-F]{64}\b/i;
const SOL_VM_PRIVKEY_RE = /\bvm\.(?:startBroadcast|addr)\s*\(\s*0x[0-9a-fA-F]{64}\b/;

function lintSolidityFile(rel: string, source: string, issues: PolyglotLintIssue[]): void {
  const { codeLines, commentLines, rawLines } = tokenizeCStyle(source);
  const isSrc = rel.startsWith("src/");
  const isScript = rel.startsWith("script/");
  checkCStyleComments(commentLines, rel, SOL_COMMENT_RULES, issues);

  for (let i = 0; i < codeLines.length; i += 1) {
    const lineNo = i + 1;
    const line = codeLines[i]!;
    const raw = rawLines[i]!;

    if ((isSrc || isScript) && (SOL_PRIVKEY_ASSIGN_RE.test(raw) || SOL_VM_PRIVKEY_RE.test(raw))) {
      issues.push({
        rule: "solidity/hardcoded-private-key",
        file: rel,
        line: lineNo,
        message: "hardcoded 32-byte private key literal is forbidden; read keys from vm.envUint()",
      });
    }

    if (!isSrc) continue;

    if (/\btx\s*\.\s*origin\b/.test(line)) {
      issues.push({
        rule: "solidity/tx-origin",
        file: rel,
        line: lineNo,
        message: "tx.origin is forbidden in src/; authenticate via msg.sender",
      });
    }
    if (/\bselfdestruct\s*\(/.test(line)) {
      issues.push({
        rule: "solidity/selfdestruct",
        file: rel,
        line: lineNo,
        message: "selfdestruct is forbidden in src/",
      });
    }
    if (/\bsuicide\s*\(/.test(line)) {
      issues.push({
        rule: "solidity/suicide",
        file: rel,
        line: lineNo,
        message: "suicide is forbidden in src/",
      });
    }
    if (/\.\s*delegatecall\s*\(/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@audit\b/)) {
      issues.push({
        rule: "solidity/delegatecall",
        file: rel,
        line: lineNo,
        message: "delegatecall requires an explicit @audit annotation comment",
      });
    }
    if (/\bassembly\s*(?:"[^"]*"\s*)?\{/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@audit\b/)) {
      issues.push({
        rule: "solidity/assembly",
        file: rel,
        line: lineNo,
        message: "inline assembly requires an explicit @audit annotation comment",
      });
    }
    if (/\bunchecked\s*\{/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@audit\b/)) {
      issues.push({
        rule: "solidity/unchecked",
        file: rel,
        line: lineNo,
        message: "unchecked arithmetic block requires an explicit @audit annotation comment",
      });
    }
    if (/\.\s*(?:call|send)\s*(?:\{[^}]*\}\s*)?\(/.test(line)) {
      const checked = /\(\s*bool\b[^=]*=|\bbool\s+\w+\s*=|\b(?:require|if|assert)\s*\(/.test(line);
      if (!checked) {
        issues.push({
          rule: "solidity/unchecked-call",
          file: rel,
          line: lineNo,
          message: "low-level .call()/.send() must capture and check its boolean return value",
        });
      }
    }
  }

  if (isSrc) {
    checkCStyleFunctionLengths(codeLines, /\bfunction\s+([A-Za-z_]\w*)\s*\(/, "solidity/max-lines", rel, issues);
  }
}

function lintSolidityOwner(ownerDir: string): PolyglotLintResult {
  const files: string[] = [];
  for (const dirName of ["src", "script", "test"]) {
    const sub = path.join(ownerDir, dirName);
    if (fs.existsSync(sub)) {
      walkFiles(sub, ".sol", dirName, files, SOLIDITY_SKIP_DIRS);
    }
  }
  if (files.length === 0) return summarize("solidity", []);
  const issues: PolyglotLintIssue[] = [];
  for (const rel of files) {
    const source = fs.readFileSync(path.join(ownerDir, rel), "utf8");
    lintSolidityFile(rel, source, issues);
  }
  sortIssues(issues);
  return summarize("solidity", issues);
}

const SWIFT_TEST_FILE_RE = /(?:^|\/)Tests\/|Tests?\.swift$/;
const SWIFT_COMMENT_RULES: CStyleCommentRules = {
  warnRule: "swift/comments",
  commentRule: "swift/comments",
  disableRule: "swift/disable-directives",
  allowedRe: /^(?:\/\/\/|\/\*\*|\s*\*|\/\/\s*(?:[A-Za-z0-9_./-]+\.md\b|spec\/|--\s*\S|MARK\s*:|swift-tools-version\s*:|@audit\b))/i,
  disableRe: /\b(swiftlint:disable(?::(?:next|this|previous))?)\b(.*)$/i,
  forbiddenDisableRe: /\b(?:all|force_unwrapping|force_try|force_cast)\b/i,
  strayMessage: "stray comment is forbidden; only spec citations, doc comments, and governed directives are allowed",
};

function lintSwiftFile(rel: string, source: string, issues: PolyglotLintIssue[]): void {
  const { codeLines, commentLines, rawLines } = tokenizeCStyle(source, "swift");
  const isTest = SWIFT_TEST_FILE_RE.test(rel);
  checkCStyleComments(commentLines, rel, SWIFT_COMMENT_RULES, issues);
  const secretVars = collectTypedSecretVars(codeLines, /\b(?:let|var)\s+([A-Za-z_]\w*)\s*:\s*Secret\w*/);

  for (let i = 0; i < codeLines.length; i += 1) {
    const lineNo = i + 1;
    const line = codeLines[i]!;
    const raw = rawLines[i]!;

    if (isTest) {
      if (/\bXCTSkip\s*\(/.test(line)) {
        issues.push({ rule: "swift/test-hygiene", file: rel, line: lineNo, message: "XCTSkip() skipped tests are forbidden" });
      }
      continue;
    }

    if (/\b(?:try|as)!(?!\s*=)/.test(line) || /[A-Za-z0-9_\])]!(?!=)/.test(line)) {
      issues.push({ rule: "swift/force-unwrap", file: rel, line: lineNo, message: "force unwrap (! / try! / as!) is forbidden in Swift source" });
    }
    if (/\b(?:fatalError|preconditionFailure|exit)\s*\(/.test(line)) {
      issues.push({ rule: "swift/fatal", file: rel, line: lineNo, message: "fatalError()/preconditionFailure()/exit() is forbidden in Swift source" });
    }
    if (/\b(?:Unsafe(?:Mutable)?(?:Raw)?(?:Buffer)?Pointer|unsafeBitCast)\b/.test(line)) {
      issues.push({ rule: "swift/unsafe", file: rel, line: lineNo, message: "unsafe pointer/bitcast API is forbidden in Swift source" });
    }
    if (/\b(?:sleep|usleep|Thread\.sleep|Timer\.scheduledTimer)\s*\(/.test(line)) {
      issues.push({ rule: "swift/no-timers", file: rel, line: lineNo, message: "blocking sleep/timer call is forbidden in Swift source" });
    } else if (/\bTask\.sleep\s*\(([^)]*)\)/.test(line)) {
      const arg = /\bTask\.sleep\s*\(([^)]*)\)/.exec(line)?.[1] ?? "";
      if (!/^(?:nanoseconds:\s*)?0$/.test(arg.trim())) {
        issues.push({ rule: "swift/no-timers", file: rel, line: lineNo, message: "non-zero Task.sleep() is forbidden in Swift source" });
      }
    }
    if (/(?<![A-Za-z0-9_.])\b(?:print|debugPrint|dump)\s*\(/.test(line)) {
      issues.push({ rule: "swift/no-print", file: rel, line: lineNo, message: "print()/debugPrint()/dump() is forbidden in Swift source" });
    }
    if (/environment\s*\[\s*"[^"]*(?:SECRET|PASSWORD|PASSWD|PRIVATE_KEY|SIGNING_KEY|API_KEY|TOKEN|AUTH)[^"]*"\s*\]\s*\?\?\s*"[^"]+"/i.test(raw)) {
      issues.push({ rule: "swift/secrets", file: rel, line: lineNo, message: "hardcoded fallback default for secret environment variable is forbidden" });
    }
    if (/\b(?:execute|query|rawQuery)\s*\([^)]*"[^"]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^"]*\\\(/i.test(raw)) {
      issues.push({ rule: "swift/sql-injection", file: rel, line: lineNo, message: "SQL string interpolation is forbidden; use bound parameters" });
    }
    checkSecretLogLine(secretVars, line, raw, /\b(?:print|debugPrint|NSLog|os_log|logger\.\w+)\s*\(/, "swift/secret-log", rel, lineNo, issues);
  }

  if (!isTest) {
    checkCStyleFunctionLengths(codeLines, /\bfunc\s+([A-Za-z_]\w*)\s*[<(]/, "swift/max-lines", rel, issues);
  }
}

const KOTLIN_TEST_FILE_RE = /(?:^|\/)(?:test|tests|androidTest)\/|Tests?\.kt$/;
const KOTLIN_FORBIDDEN_SUPPRESS_RE = /\b(?:ALL|UNCHECKED_CAST|UnsafeCallOnNullableType|DEPRECATION)\b/i;
const KOTLIN_COMMENT_RULES: CStyleCommentRules = {
  warnRule: "kotlin/comments",
  commentRule: "kotlin/comments",
  disableRule: "kotlin/disable-directives",
  allowedRe: /^(?:\/\*\*|\s*\*|\/\/\s*(?:[A-Za-z0-9_./-]+\.md\b|spec\/|--\s*\S|@audit\b))/i,
  disableRe: /\b(ktlint-disable|detekt\s*:\s*disable)\b(.*)$/i,
  forbiddenDisableRe: KOTLIN_FORBIDDEN_SUPPRESS_RE,
  strayMessage: "stray comment is forbidden; only spec citations, KDoc, and governed directives are allowed",
};

function lintKotlinFile(rel: string, source: string, issues: PolyglotLintIssue[]): void {
  const { codeLines, commentLines, rawLines } = tokenizeCStyle(source, "kotlin");
  const isTest = KOTLIN_TEST_FILE_RE.test(rel);
  checkCStyleComments(commentLines, rel, KOTLIN_COMMENT_RULES, issues);
  const secretVars = collectTypedSecretVars(codeLines, /\b(?:val|var)\s+([A-Za-z_]\w*)\s*:\s*Secret\w*/);

  for (let i = 0; i < codeLines.length; i += 1) {
    const lineNo = i + 1;
    const line = codeLines[i]!;
    const raw = rawLines[i]!;

    const sup = /@Suppress\s*\(([^)]*)\)/.exec(raw);
    if (sup) {
      const arg = sup[1]!.trim();
      if (!arg) {
        issues.push({ rule: "kotlin/disable-directives", file: rel, line: lineNo, message: "empty @Suppress() is forbidden" });
      } else if (KOTLIN_FORBIDDEN_SUPPRESS_RE.test(arg)) {
        issues.push({ rule: "kotlin/disable-directives", file: rel, line: lineNo, message: "@Suppress on safety/unchecked-cast rule is forbidden" });
      } else if (!hasLineCommentMatch(commentLines, lineNo, REASON_SUFFIX_RE)) {
        issues.push({ rule: "kotlin/disable-directives", file: rel, line: lineNo, message: "@Suppress(...) requires a '// -- <reason>' comment" });
      }
    }

    if (isTest) {
      if (/@(?:Ignore|Disabled)\b/.test(line)) {
        issues.push({ rule: "kotlin/test-hygiene", file: rel, line: lineNo, message: "@Ignore/@Disabled skipped tests are forbidden" });
      }
      if (/\b(?:mockk|spyk|Mockito\.mock)\s*[<(]/.test(line)) {
        issues.push({ rule: "kotlin/test-hygiene", file: rel, line: lineNo, message: "mocking framework call is forbidden in tests; test against real code or boundary emulators" });
      }
      continue;
    }

    if (line.includes("!!")) {
      issues.push({ rule: "kotlin/force-unwrap", file: rel, line: lineNo, message: "non-null assertion (!!) is forbidden in Kotlin source" });
    }
    if (/\b(?:TODO|error|exitProcess)\s*\(|\bSystem\.exit\s*\(/.test(line)) {
      issues.push({ rule: "kotlin/fatal", file: rel, line: lineNo, message: "TODO()/error()/System.exit()/exitProcess() is forbidden in Kotlin source" });
    }
    if (/\bsun\.misc\.Unsafe\b|\bRuntime\.getRuntime\s*\(\s*\)\s*\.exec\s*\(/.test(line) || (/\bProcessBuilder\s*\(/.test(line) && /"(?:sh|bash|cmd)"/.test(raw))) {
      issues.push({ rule: "kotlin/unsafe", file: rel, line: lineNo, message: "unsafe/shell execution API is forbidden in Kotlin source" });
    }
    if (/\bThread\.sleep\s*\(|\bTimer\s*\(\s*\)\s*\.schedule\s*\(/.test(line)) {
      issues.push({ rule: "kotlin/no-timers", file: rel, line: lineNo, message: "blocking sleep/timer call is forbidden in Kotlin source" });
    } else if (/\bdelay\s*\(([^)]*)\)/.test(line)) {
      const arg = /\bdelay\s*\(([^)]*)\)/.exec(line)?.[1]?.trim() ?? "";
      if (!/^0L?$/.test(arg)) {
        issues.push({ rule: "kotlin/no-timers", file: rel, line: lineNo, message: "non-zero delay() timer is forbidden in Kotlin source" });
      }
    }
    if (/(?<![A-Za-z0-9_.])\b(?:println|print)\s*\(/.test(line)) {
      issues.push({ rule: "kotlin/no-print", file: rel, line: lineNo, message: "println()/print() is forbidden in Kotlin source" });
    }
    if (/System\.getenv\s*\(\s*"[^"]*(?:SECRET|PASSWORD|PASSWD|PRIVATE_KEY|SIGNING_KEY|API_KEY|TOKEN|AUTH)[^"]*"\s*\)\s*\?:\s*"[^"]+"/i.test(raw)) {
      issues.push({ rule: "kotlin/secrets", file: rel, line: lineNo, message: "hardcoded fallback default for secret environment variable is forbidden" });
    }
    if (/\b(?:rawQuery|execSQL|executeQuery|executeUpdate)\s*\([^)]*"[^"]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^"]*\$[A-Za-z_{]/i.test(raw)) {
      issues.push({ rule: "kotlin/sql-injection", file: rel, line: lineNo, message: "SQL string interpolation is forbidden; use bound parameters" });
    }
    checkSecretLogLine(secretVars, line, raw, /\b(?:println|print|Log\.[diewv]|logger\.\w+)\s*\(/, "kotlin/secret-log", rel, lineNo, issues);
  }

  if (!isTest) {
    checkCStyleFunctionLengths(codeLines, /\bfun\s+(?:<[^>]+>\s*)?(?:[A-Za-z_]\w*\.)?([A-Za-z_]\w*)\s*\(/, "kotlin/max-lines", rel, issues);
  }
}

function lintSwiftOwner(ownerDir: string): PolyglotLintResult {
  return lintSimpleOwner(ownerDir, "swift", ".swift", lintSwiftFile);
}

function lintKotlinOwner(ownerDir: string): PolyglotLintResult {
  return lintSimpleOwner(ownerDir, "kotlin", ".kt", lintKotlinFile);
}

/** Fast, zero-external-dependency static policy linter for Solidity, Swift, and Kotlin owners. */
export function lintPolyglotOwner(ownerDir: string, lang: TargetLang): PolyglotLintResult {
  const resolvedOwnerDir = path.resolve(ownerDir);
  if (!fs.existsSync(resolvedOwnerDir)) {
    return summarize(lang, []);
  }
  switch (lang) {
    case "solidity":
      return lintSolidityOwner(resolvedOwnerDir);
    case "swift":
      return lintSwiftOwner(resolvedOwnerDir);
    case "kotlin":
      return lintKotlinOwner(resolvedOwnerDir);
    case "vibelang":
    case "ts":
    case "specs-only":
      return { ok: true, issues: [], summary: `no polyglot policy rules for ${lang}` };
  }
}

/** Run `lintPolyglotOwner` and convert any failures into a target stage outcome. */
export function policyLintStageFailure(
  ownerDir: string,
  lang: TargetLang,
): Promise<{ readonly ok: false; readonly summary: string; readonly detail: string; readonly cacheable: false } | undefined> {
  const policy = lintPolyglotOwner(ownerDir, lang);
  return Promise.resolve(policy.ok ? undefined : {
    ok: false,
    summary: policy.summary,
    detail: policy.issues.map((i) => `${i.file}:${i.line} [${i.rule}] ${i.message}`).join("\n"),
    cacheable: false,
  } as const);
}
