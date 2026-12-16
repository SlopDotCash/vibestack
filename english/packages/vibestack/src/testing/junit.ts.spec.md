# junit.ts

*Source: [packages/vibestack/src/testing/junit.ts](../../../../../packages/vibestack/src/testing/junit.ts) · TypeScript · rev `56afb07e21ad`*

## Types & Contracts

- **`ParsedJunitTestCase`** *(interface)* — readonly `classname: string`, readonly `name: string`, readonly `file?: string`, readonly `status: "passed" | "failed" | "skipped"`, readonly `durationMs: number`, readonly `failureMessages: readonly string[]` · [junit.ts:1–8](../../../../../packages/vibestack/src/testing/junit.ts#L1-L8)

## Behavior

### `decodeXmlEntities(text)`

*Takes `text: string`; returns `string`.*

Returns the result of `text .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1") .replace(/&#x([0-9a-fA-F]+);/g, (_, …`.

*Source: [junit.ts:10–26](../../../../../packages/vibestack/src/testing/junit.ts#L10-L26)*

### `parseXmlAttributes(rawAttrs)`

*Takes `rawAttrs: string`; returns `Record<string, string>`.*

- Computes `attrs` as `{}`.
- Computes `attrRe` as `/([A-Za-z_][A-Za-z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g`.
- **For const match of rawAttrs.matchAll(attrRe):**
  - Computes `key` as `match[1]`.
  - Computes `val` as `match[2] ?? match[3] ?? ""`.
  - Updates `attrs[key] = decodeXmlEntities(val)`.
- Returns `attrs`.

*Source: [junit.ts:28–37](../../../../../packages/vibestack/src/testing/junit.ts#L28-L37)*

### `parseJunitXml(xml)`

Zero-dependency JUnit / xUnit XML parser shared by pytest, Swift, and Gradle QA runners.

*Takes `xml: string`; returns `ParsedJunitTestCase[]`.*

- Computes `cases` as `[]`.
- Computes `testcaseRe` as `/<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g`.
- **For const match of xml.matchAll(testcaseRe):**
  - Calls `parseXmlAttributes(match[1] ?? "")` (as `attrs`).
  - Computes `body` as `match[2] ?? ""`.
  - Computes `classname` as `attrs.classname ?? ""`.
  - Computes `name` as `attrs.name ?? "test"`.
  - Computes `file` as `attrs.file`.
  - Computes `rawTime` as `attrs.time ? Number.parseFloat(attrs.time) : 0`.
  - Computes `durationMs` as `Number.isFinite(rawTime) && rawTime >= 0 ? Math.round(rawTime * 1000) : 0`.
  - Computes `failureMessages` as `[]`.
  - Computes `status` as `"passed"`.
  - Computes `failRe` as `/<(failure|error)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g`.
  - **For const fMatch of body.matchAll(failRe):**
    - Updates `status = "failed"`.
    - Calls `parseXmlAttributes(fMatch[2] ?? "")` (as `fAttrs`).
    - Calls `(fAttrs.message ?? "").trim()` (as `msg`).
    - Calls `decodeXmlEntities((fMatch[3] ?? "").trim()).trim()` (as `inner`).
    - Calls `[msg, inner].filter(Boolean).join("\n")` (as `combined`).
    - **If** `combined`:
      - Calls `failureMessages.push(combined)`.
    - **Otherwise:**
      - Calls `failureMessages.push(`${classname ? `${classname}.` : ""}${name} failed`)`.
  - If `status` is not "failed" and `/` is below `skipped\b/.test(body)`, updates `status = "skipped"`.
  - Calls `cases.push({ classname, name, ...(file ? { file } : {}), status, durationMs, failureMes…`.
- Returns `cases`.

*Source: [junit.ts:40–82](../../../../../packages/vibestack/src/testing/junit.ts#L40-L82)*
