import { operators } from "./formal-english.ts";
import { plainText, scanSpec } from "./scan.ts";

const vocabulary = new Map([
  ...Object.entries(operators).map(([words, [, op]]) => [op, words] as const),
  ["*", "times"], ["/", "divided by"], ["%", "modulo"], ["=>", "gives"],
  ["int", "integer"], ["bool", "boolean"], ["str", "string"], ["...", "copy of "],
  ["::", "'s "], [": ", " of "], ["|", "case"],
]);
const symbols = new Map([...vocabulary].map(([key, value]) => [value, key]));
symbols.set(" set to ", ": ");
symbols.set("is equal to", "==");
const reserved = /^(?:pure|def|val|const|type|import|export|module|action|var|temporal|nondet|assume|run|instance|override)$/;
const name = "[A-Za-z_]\\w*";
const pattern = (source: string) => new RegExp("^" + source);
const declaration = pattern("(?:pure (?:def|val)|type|import|const) ");
const definition = pattern("pure def (" + name + ")\\(([^)]*)\\): (.+?) =(?= |$)");
const check = pattern("Check (" + name + ")\\(([^)]*)\\) when(?= |$)");
const compute = pattern("Compute (" + name + ")\\(([^)]*)\\) returning (.+?) using(?= |$)");
const record = pattern("type (" + name + ") = \\{ (.+) \\}$");
const fields = pattern("Record (" + name + ") has (.+)$");
const choice = pattern("type (" + name + ") = (.+ \\| .+)$");
const alternatives = pattern("Choice (" + name + ") is one of (.+)$");
const start = /^(?:Check|Compute|Record|Choice|Kind|Value|Given|Use) /;
const englishTokens = /"[^"\n]*"| set to | of |'s |copy of |is (?:at (?:least|most)|greater than|less than|equal to|not)\b|divided by\b|[A-Za-z_]\w*|\d+|-\d+|[\s\S]/g;
const quintTokens = /"[^"\n]*"|\.\.\.|::|: |>=|<=|!=|==|=>|[A-Za-z_]\w*|\d+|-\d+|./g;
const common = /^(?:"[^"\n]*"|[A-Za-z_]\w*|-?\d+|[.,()[\]{} \t])$/;

function expression(source: string, reading: boolean, assignment: boolean): string {
  const table = reading ? symbols : vocabulary;
  return source.replace(reading ? englishTokens : quintTokens, (token, at: number) => {
    if (!reading && assignment && token === ": ") return " set to ";
    if (reading && !assignment && token === "copy of ") return "copy: ";
    if (!reading && token === "==" && /^ not\b/.test(source.slice(at + token.length))) return "is equal to";
    const translated = table.get(token);
    if (translated) return translated;
    if (!common.test(token) || reserved.test(token) || (reading ? vocabulary : symbols).has(token))
      throw new Error("unsupported term " + JSON.stringify(token));
    return token;
  });
}

function translate(line: string, reading: boolean, assignment: boolean, parameters: (source: string) => string) {
  const expr = (value: string) => expression(value, reading, false);
  const body = (value: string) => expression(value, reading, true);
  const indent = line.slice(0, line.length - line.trimStart().length);
  const text = line.slice(indent.length);
  if (!text) return "";
  if (indent) {
    const local = text.match(reading ? /^Let (\w+) be(?= |$)/ : /^val (\w+) =(?= |$)/);
    if (local) return indent + (reading ? "val " + local[1] + " =" : "Let " + local[1] + " be") + body(text.slice(local[0].length));
    return indent + (assignment ? body(text) : expr(text));
  }
  if (!reading) {
    const def = text.match(definition);
    if (def) {
      const signature = def[1] + "(" + parameters(def[2]) + ")";
      return (def[3] === "bool" ? "Check " + signature + " when" : "Compute " + signature + " returning " + expr(def[3]) + " using") + body(text.slice(def[0].length));
    }
    const r = text.match(record);
    if (r) return "Record " + r[1] + " has " + expr(r[2]);
    const c = text.match(choice);
    if (c) return "Choice " + c[1] + " is one of " + c[2].split(" | ").map(expr).join(" or ");
  } else {
    const test = text.match(check);
    const def = test ?? text.match(compute);
    if (def) return "pure def " + def[1] + "(" + parameters(def[2]) + "): " + (test ? "bool" : expr(def[3])) + " =" + body(text.slice(def[0].length));
    const r = text.match(fields);
    if (r) return "type " + r[1] + " = { " + expr(r[2]) + " }";
    const c = text.match(alternatives);
    if (c) return "type " + c[1] + " = " + c[2].split(" or ").map(expr).join(" | ");
  }
  const use = text.match(reading ? /^Use (all of )?(\w+)( as \w+)? from ("[^"]+")$/ : /^import (\w+)(\.\*)?( as \w+)? from ("[^"]+")$/);
  if (use && !(use[reading ? 1 : 2] && use[3])) return (reading
    ? "import " + use[2] + (use[1] ? ".*" : "")
    : "Use " + (use[2] ? "all of " : "") + use[1]) + (use[3] ?? "") + " from " + use[4];
  const value = text.match(reading ? /^(Value|Kind) (.+?) (equals|means)(?= |$)/ : /^(pure val|type) (.+?) =(?= |$)/);
  if (value) {
    const isType = value[1] === "Kind" || value[1] === "type";
    if (reading && value[3] !== (isType ? "means" : "equals")) throw new Error(isType ? "use Kind … means" : "use Value … equals");
    return (reading ? (isType ? "type " : "pure val ") + expr(value[2]) + " ="
      : (isType ? "Kind " : "Value ") + expr(value[2]) + (isType ? " means" : " equals")) + (isType ? expr : body)(text.slice(value[0].length));
  }
  const opaque = text.match(reading ? /^Given (.+)$/ : /^const (.+)$/);
  if (opaque) return (reading ? "const " : "Given ") + expr(opaque[1]);
  if (/^[})]/.test(text)) return assignment ? body(text) : expr(text);
  throw new Error("expected a declaration or an indented continuation");
}

function convert(lines: string[], file: string, first: number, reading: boolean): string[] {
  let open = false;
  let assignment = false;
  let count = 0;
  let last = -1;
  const result: string[] = [];
  const fail = (i: number, message: string): never => { throw new Error(file + ":" + (first + i) + ": " + message); };
  const finish = () => {
    if (!open) return;
    if (reading) fail(last, "end the declaration with a period");
    result[last] += ".";
    open = false;
  };
  for (let i = 0; i < lines.length; i++) {
    const begin = i;
    let line = lines[i].trimEnd();
    if (!line) { result.push(""); continue; }
    if (line.startsWith(reading ? "Note " : "// ")) {
      result.push((reading ? "// " : "Note ") + line.slice(reading ? 5 : 3));
      continue;
    }
    if ((reading ? start : declaration).test(line)) {
      finish();
      open = true;
      assignment = reading ? /^(?:Check|Compute|Value) /.test(line) : line.startsWith("pure ");
      count++;
      if (/^(?:pure def|Check|Compute) \w+\([^)]*$/.test(line)) {
        while (!lines[i].includes(")")) {
          if (!/^[ \t]+\S/.test(lines[i + 1] ?? "")) fail(begin, "complete the parameter list on indented lines");
          i++;
        }
        line = lines.slice(begin, i + 1).join("\n").trimEnd();
      }
    }
    if (!open) fail(i, "start a rule with Use, Record, Choice, Kind, Given, Value, Check or Compute");
    const ends = reading && line.endsWith(".");
    let at = i;
    const parameters = (source: string) => source.split("\n").map((part, offset) => {
      at = begin + offset;
      return expression(part, reading, false);
    }).join("\n");
    try {
      const translated = translate(ends ? line.slice(0, -1) : line, reading, assignment, parameters);
      for (const part of translated.split("\n")) result.push(part);
    } catch (e) { fail(at, (e as Error).message); }
    last = i;
    if (ends) open = false;
  }
  finish();
  if (!count) fail(0, "expected a declaration");
  return result;
}

export function lowerRules(lines: string[], file: string, first: number) {
  return convert(lines, file, first, true);
}

export function describeRules(lines: string[], file: string, first: number) {
  const english = convert(lines, file, first, false);
  const check = lowerRules(english, file, first);
  const changed = lines.findIndex((line, i) => line !== check[i]);
  if (changed >= 0) throw new Error(file + ":" + (first + changed) + ": cannot preserve the exact model for this declaration");
  return english;
}

export function englishSpec(file: string, source: string) {
  const lines = scanSpec(plainText(file, source));
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].kind !== "open quint") continue;
    const begin = i++;
    while (lines[i]?.kind === "quint") i++;
    if (lines[i]?.kind !== "close" || !/^\s*(?:`{3,}|~{3,})\s*quint\s*$/.test(lines[begin].text))
      throw new Error(file + ":" + (begin + 1) + ": use a closed bare quint fence");
    const rendered = describeRules(lines.slice(begin + 1, i).map((line) => line.text), file, begin + 2);
    lines[begin].text = lines[begin].text.replace("quint", "rules");
    for (const [offset, line] of rendered.entries()) lines[begin + offset + 1].text = line;
  }
  return lines.map((line) => line.text).join("\n");
}

const verbs = /^(?:Use|Record|Choice|Kind|Value|Given|Check|Compute|Let|Rule|Action|Field|Input|Allow|Set|Keep|Append|Emit|changes|uses|call|satisfies|returning|using|has|equals|means)$/;
const connective = /^(?:one|of|or|and|as|by|with|actor|when|exactly|to|from|if|then|else|implies|iff|not|all|nothing|none|match|some|no|in|be|set|version|On|refusal|keep|emit|length)$/;
type RuleToken = { text: string; at: number; kind: "verb" | "noun" | "operator" | "literal" | "identifier" | "plain" };

export function ruleTokens(source: string): RuleToken[] {
  const tokens: RuleToken[] = [];
  let previous = "";
  for (const part of source.matchAll(englishTokens)) {
    const text = part[0];
    const value = text.trim();
    const kind = !value ? "plain" : /^(?:"|-?\d|true$|false$)/.test(value) ? "literal"
      : previous === "Action" || previous === "Compute" || previous === "Check" || previous === "call" ? "verb"
      : verbs.test(value) ? "verb" : connective.test(value) || symbols.has(text) ? "operator"
      : /^(?:[A-Z]|integer$|string$|boolean$|int$|bool$|str$)/.test(value) || previous === "." || previous === "Field" || previous === "Input" ? "noun"
      : /^[a-z_]\w*$/.test(value) ? "identifier" : "plain";
    tokens.push({ text, at: part.index, kind });
    if (value) previous = value;
  }
  return tokens;
}
