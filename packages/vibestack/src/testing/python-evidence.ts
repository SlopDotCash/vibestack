export const PYTEST_CONFIG_FILES: ReadonlySet<string> = new Set([
  "conftest.py", "pytest.ini", ".pytest.ini", "pytest.toml", ".pytest.toml", "tox.ini", "setup.cfg",
]);

interface PythonSource {
  code: string[];
  comments: [number, number][];
  docstrings: [number, number][];
}

export function scanPythonLines(lines: readonly string[]): PythonSource {
  const result: PythonSource = { code: [], comments: [], docstrings: [] };
  let quote = "";
  let docStart: number | undefined;
  let allowsDoc = true;
  let offset = 0;
  let header = "";
  for (const raw of lines) {
    let code = "";
    for (let i = 0; i < raw.length;) {
      const ch = raw[i]!;
      if (quote) {
        if (ch === "\\") { i += 2; continue; }
        if (!raw.startsWith(quote, i)) { i++; continue; }
        i += quote.length;
        if (docStart !== undefined && /^\s*(?:#.*)?$/.test(raw.slice(i))) result.docstrings.push([docStart, offset + i]);
        quote = "";
        docStart = undefined;
        continue;
      }
      if (ch === "#") {
        result.comments.push([offset + i, offset + raw.length]);
        break;
      }
      if (ch === '"' || ch === "'") {
        quote = raw.startsWith(ch.repeat(3), i) ? ch.repeat(3) : ch;
        if (allowsDoc && quote.length === 3 && /^\s*[ru]?$/i.test(code)) docStart = offset + i;
        allowsDoc = false;
        code += " ";
        i += quote.length;
        continue;
      }
      code += ch;
      i++;
    }
    if (code.trim()) {
      if (/^(?:async\s+)?(?:def|class)\s/.test(code.trim())) header = code.trim();
      else if (header) header += code.trim();
      allowsDoc = header.endsWith(":");
      if (allowsDoc || header.includes("):")) header = "";
    }
    result.code.push(code);
    offset += raw.length + 1;
  }
  return result;
}

function pythonStatements(code: readonly string[]): { line: number; end: number; text: string }[] {
  const statements: { line: number; end: number; text: string }[] = [];
  let depth = 0;
  let text = "";
  let line = 1;
  for (let i = 0; i < code.length; i++) {
    const raw = code[i]!.trimEnd();
    if (!text) line = i + 1;
    for (const ch of raw) {
      if ("([{".includes(ch)) depth++;
      if (")]}".includes(ch)) depth = Math.max(0, depth - 1);
    }
    const continued = raw.endsWith("\\");
    text += text ? " " + raw.trimStart() : raw;
    if (continued) text = text.slice(0, -1);
    if (continued || depth) continue;
    if (text.trim()) statements.push({ line, end: i + 1, text });
    text = "";
  }
  return statements;
}

interface PythonTestSpan {
  name: string;
  startLine: number;
  endLine: number;
  inactive?: boolean;
}

const inactiveDecorator = /^@(?:(?:pytest\.)?mark\.(?:skip\b|xfail\b|skipif\(\s*(?:condition\s*=\s*)?True\s*[,)])|(?:unittest\.)?skip(?:\b|If\(\s*True\s*[,)]|Unless\(\s*False\s*[,)]))/;
const indentation = (text: string) => text.length - text.trimStart().length;

function inlineBody(definition: string): string {
  let depth = 0;
  for (let i = 0; i < definition.length; i++) {
    const ch = definition[i]!;
    if ("([{".includes(ch)) depth++;
    else if (")]}".includes(ch)) depth--;
    else if (!depth && ch === ":") return definition.slice(i + 1).trim();
  }
  return "";
}

export function scanPythonTestDefs(lines: readonly string[], code: readonly string[] = scanPythonLines(lines).code): PythonTestSpan[] {
  const statements = pythonStatements(code);
  const spans: PythonTestSpan[] = [];
  const parents: { indent: number; name: string; inactive: boolean }[] = [];
  let decoratorStart: number | undefined;
  let disabled = false;
  const moduleDisabled = statements.some(({ text }) => /^(?:pytestmark\s*=\s*(?:\[\s*)?pytest\.mark\.(?:skip|xfail)\b|__test__\s*=\s*False\b)/.test(text));
  const declared = new Map<string, PythonTestSpan>();
  for (let i = 0; i < statements.length; i++) {
    const { line, end, text } = statements[i]!;
    const indent = indentation(text);
    const trimmed = text.trimStart();
    while (parents.length && parents.at(-1)!.indent >= indent) parents.pop();
    if (trimmed.startsWith("@")) {
      decoratorStart ??= line;
      disabled ||= inactiveDecorator.test(trimmed);
      continue;
    }
    if (parents.length && /^__test__\s*=\s*False\b/.test(trimmed)) parents.at(-1)!.inactive = true;
    const startLine = decoratorStart ?? line;
    const inactive = disabled || moduleDisabled || parents.some((p) => p.inactive);
    decoratorStart = undefined;
    disabled = false;
    const cls = /^class\s+([A-Za-z_]\w*)/.exec(trimmed);
    if (cls) {
      parents.push({ indent, name: cls[1]!, inactive: inactive || (!cls[1]!.startsWith("Test") && !/\b(?:IsolatedAsyncio)?TestCase\b/.test(trimmed)) });
      continue;
    }
    const fn = /^(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(/.exec(trimmed);
    if (!fn) continue;
    if (!fn[1]!.startsWith("test")) {
      parents.push({ indent, name: fn[1]!, inactive: true });
      continue;
    }
    const parts = [inlineBody(trimmed)];
    let endLine = end;
    for (let j = i + 1; j < statements.length && indentation(statements[j]!.text) > indent; j++) {
      endLine = statements[j]!.end;
      parts.push(statements[j]!.text.trim());
      i = j;
    }
    while (endLine < lines.length && indentation(lines[endLine]!) > indent && lines[endLine]!.trimStart().startsWith("#")) endLine++;
    const body = parts.filter(Boolean);
    const empty = body.every((s) => /^(?:pass|\.\.\.|return(?: None)?|assert\s+True(?:\s*,.*)?|assert\s+([0-9]+)\s*==\s*\1)\s*;?$/.test(s));
    const skipped = /^(?:pytest\.(?:skip|xfail)|self\.skipTest)\s*\(/.test(body[0] ?? "");
    const name = [...parents.map((p) => p.name), fn[1]!].join("::");
    const previous = declared.get(name);
    if (previous) previous.inactive = true;
    const span = { name, startLine, endLine, ...(inactive || empty || skipped ? { inactive: true } : {}) };
    declared.set(name, span);
    spans.push(span);
  }
  return spans;
}

export function pythonImports(code: readonly string[]) {
  const imports: { line: number; module: string; binding: string; member?: string }[] = [];
  for (const { line, text } of pythonStatements(code)) {
    for (const piece of text.split(";")) {
      const statement = /(?:^|:)\s*(?:from\s+([.\w\s]+?)\s+)?import\b\s*(.+)$/.exec(piece);
      if (!statement) continue;
      const from = statement[1]?.replace(/\s+/g, "");
      for (const item of statement[2]!.replace(/[()]/g, "").split(",")) {
        const [name, alias] = item.trim().replace(/\s*\.\s*/g, ".").split(/\s+as\s+/);
        if (!name) continue;
        const module = from === "gen" ? `gen.${name}` : from ?? name;
        imports.push({
          line, module, binding: alias ?? (from ? name : name.split(".")[0]!),
          ...(from && from !== "gen" && name !== "*" ? { member: name } : {}),
        });
      }
    }
  }
  return imports;
}

export function pythonTestReach(code: readonly string[], ignored: ReadonlySet<string>) {
  const bindings = new Map<string, "gen" | "app">();
  for (const { module, binding } of pythonImports(code)) {
    const top = module.split(".")[0]!;
    if (top === "gen") bindings.set(binding, "gen");
    else if (!ignored.has(top)) bindings.set(binding, "app");
  }
  const helpers = new Map<string, [number, number]>();
  for (let i = 0; i < code.length; i++) {
    const name = /^(?:async\s+)?(?:def|class)\s+(\w+)/.exec(code[i]!)?.[1];
    if (!name || name.startsWith("test")) continue;
    let j = i + 1;
    while (j < code.length && (!code[j]!.trim() || indentation(code[j]!) > 0)) j++;
    helpers.set(name, [i + 1, j]);
  }
  return (first: number, last: number): boolean => {
    let gen = false;
    const seen = new Set<string>();
    const ranges: [number, number][] = [[first, last]];
    for (const [start, end] of ranges) {
      for (const line of code.slice(start - 1, end)) {
        if (/^\s*(?:from|import)\b/.test(line)) continue;
        for (const [name] of line.matchAll(/(?<![.\w])[A-Za-z_]\w*/g)) {
          if (seen.has(name)) continue;
          seen.add(name);
          const binding = bindings.get(name);
          if (binding === "app") return false;
          if (binding === "gen") gen = true;
          const helper = helpers.get(name);
          if (helper) ranges.push(helper);
        }
      }
    }
    return gen;
  };
}
