# junit.ts

*Source: [packages/vibestack/src/testing/junit.ts](../../../../../packages/vibestack/src/testing/junit.ts) · TypeScript · rev `56afb07e21ad`*

## Types & Contracts

- **`ParsedJunitTestCase`** *(interface)* — readonly `classname: string`, readonly `name: string`, readonly `file?: string`, readonly `status: "passed" | "failed" | "skipped"`, readonly `durationMs: number`, readonly `failureMessages: readonly string[]` · [junit.ts:1–8](../../../../../packages/vibestack/src/testing/junit.ts#L1-L8)

## Behavior

### `decodeXmlEntities(text)`

*Takes `text` (`string`); returns `string`.*

Returns the result of `text .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1") .replace(/&#x([0-9a-fA-F]+);/g, (_, …`.

*Source: [junit.ts:10–26](../../../../../packages/vibestack/src/testing/junit.ts#L10-L26)*

### `parseXmlAttributes(rawAttrs)`

*Takes `rawAttrs` (`string`); returns `Record<string, string>`.*

- Sets `attrs` to `{}`.
- Sets `attrRe` to `/([A-Za-z_][A-Za-z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g`.
- **For each `match` in `rawAttrs.matchAll(attrRe)`:**
  - Sets `key` to `match[1]`.
  - Sets `val` to `match[2] ?? match[3] ?? ""`.
  - Updates `attrs[key] = decodeXmlEntities(val)`.
- Returns `attrs`.

*Source: [junit.ts:28–37](../../../../../packages/vibestack/src/testing/junit.ts#L28-L37)*

### `parseJunitXml(xml)`

Zero-dependency JUnit / xUnit XML parser shared by pytest, Swift, and Gradle QA runners.

*Takes `xml` (`string`); returns `ParsedJunitTestCase[]`.*

- Sets `cases` to `[]`.
- Sets `testcaseRe` to `/<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g`.
- **For each `match` in `xml.matchAll(testcaseRe)`:**
  - Calls `parseXmlAttributes(match[1] ?? "")` (as `attrs`).
  - Sets `body` to `match[2] ?? ""`.
  - Sets `classname` to `attrs.classname ?? ""`.
  - Sets `name` to `attrs.name ?? "test"`.
  - Sets `file` to `attrs.file`.
  - Sets `rawTime` to `Number.parseFloat(attrs.time)` when `attrs.time`, otherwise `0`.
  - Sets `durationMs` to `Math.round(rawTime * 1000)` when `rawTime` is a finite number and `rawTime` is at least `0`, otherwise `0`.
  - Sets `failureMessages` to `[]`.
  - Sets `status` to `"passed"`.
  - Sets `failRe` to `/<(failure|error)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g`.
  - **For each `fMatch` in `body.matchAll(failRe)`:**
    - Updates `status = "failed"`.
    - Calls `parseXmlAttributes(fMatch[2] ?? "")` (as `fAttrs`).
    - Calls `(fAttrs.message ?? "").trim()` (as `msg`).
    - Calls `decodeXmlEntities((fMatch[3] ?? "").trim()).trim()` (as `inner`).
    - Calls `[msg, inner].filter(Boolean).join("\n")` (as `combined`).
    - **If** `combined`:
      - Appends `combined` to `failureMessages`.
    - **Otherwise:**
      - Appends ``${classname ? `${classname}.` : ""}${name} failed`` to `failureMessages`.
  - If `status` is not "failed" and `/` is below `skipped\b/.test(body)`, updates `status = "skipped"`.
  - Appends `{ classname, name, ...(file ? { file } : {}), status, durat…` to `cases`.
- Returns `cases`.

*Source: [junit.ts:40–82](../../../../../packages/vibestack/src/testing/junit.ts#L40-L82)*
