export interface ParsedJunitTestCase {
  readonly classname: string;
  readonly name: string;
  readonly file?: string;
  readonly status: "passed" | "failed" | "skipped";
  readonly durationMs: number;
  readonly failureMessages: readonly string[];
}

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  amp: "&",
};

function decodeXmlEntities(text: string): string {
  // One pass, so a decoded "&" never starts a second decode ("&#38;lt;" is the
  // literal text "&lt;", not "<"), and CDATA content stays literal. A numeric
  // reference past the last code point is kept as written instead of throwing.
  return text
    .split(/(<!\[CDATA\[[\s\S]*?\]\]>)/g)
    .map((part) => {
      if (part.startsWith("<![CDATA[") && part.endsWith("]]>")) return part.slice(9, -3);
      return part.replace(/&#x([0-9a-fA-F]+);|&#([0-9]+);|&(lt|gt|quot|apos|amp);/g, (whole, hex, dec, named) => {
        if (named !== undefined) return NAMED_ENTITIES[named as string]!;
        const code = Number.parseInt((hex ?? dec) as string, hex !== undefined ? 16 : 10);
        return code <= 0x10ffff ? String.fromCodePoint(code) : whole;
      });
    })
    .join("");
}

function parseXmlAttributes(rawAttrs: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRe = /([A-Za-z_][A-Za-z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  for (const match of rawAttrs.matchAll(attrRe)) {
    const key = match[1]!;
    const val = match[2] ?? match[3] ?? "";
    attrs[key] = decodeXmlEntities(val);
  }
  return attrs;
}

/** Zero-dependency JUnit / xUnit XML parser shared by Swift and Gradle QA runners. */
export function parseJunitXml(xml: string): ParsedJunitTestCase[] {
  const cases: ParsedJunitTestCase[] = [];
  const testcaseRe = /<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g;

  for (const match of xml.matchAll(testcaseRe)) {
    const attrs = parseXmlAttributes(match[1] ?? "");
    const body = match[2] ?? "";
    const classname = attrs.classname ?? "";
    const name = attrs.name ?? "test";
    const file = attrs.file;
    const rawTime = attrs.time ? Number.parseFloat(attrs.time) : 0;
    const durationMs = Number.isFinite(rawTime) && rawTime >= 0 ? Math.round(rawTime * 1000) : 0;

    const failureMessages: string[] = [];
    let status: "passed" | "failed" | "skipped" = "passed";

    const failRe = /<(failure|error)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g;
    for (const fMatch of body.matchAll(failRe)) {
      status = "failed";
      const fAttrs = parseXmlAttributes(fMatch[2] ?? "");
      const msg = (fAttrs.message ?? "").trim();
      const inner = decodeXmlEntities((fMatch[3] ?? "").trim()).trim();
      const combined = [msg, inner].filter(Boolean).join("\n");
      if (combined) failureMessages.push(combined);
      else failureMessages.push(`${classname ? `${classname}.` : ""}${name} failed`);
    }

    if (status !== "failed" && /<skipped\b/.test(body)) {
      status = "skipped";
    }

    cases.push({
      classname,
      name,
      ...(file ? { file } : {}),
      status,
      durationMs,
      failureMessages,
    });
  }

  return cases;
}
