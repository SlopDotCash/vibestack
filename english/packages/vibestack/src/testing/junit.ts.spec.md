# junit.ts

*Source: [packages/vibestack/src/testing/junit.ts](../../../../../packages/vibestack/src/testing/junit.ts) · TypeScript · rev `56afb07e21ad`*

## Types & Contracts

- **`ParsedJunitTestCase`** *(interface)* — readonly `classname: string`, readonly `name: string`, readonly `file?: string`, readonly `status: "passed" | "failed" | "skipped"`, readonly `durationMs: number`, readonly `failureMessages: readonly string[]` · [junit.ts:1–8](../../../../../packages/vibestack/src/testing/junit.ts#L1-L8)

## Behavior

### `decodeXmlEntities(text)`

*Takes `text` (`string`); returns `string`.*

Delegates to `text .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1") .replace(/&#x([0-9a-fA-F]+);/g, (_, …`.

*Source: [junit.ts:10–26](../../../../../packages/vibestack/src/testing/junit.ts#L10-L26)*

### `parseXmlAttributes(rawAttrs)`

*Takes `rawAttrs` (`string`); returns `Record<string, string>`.*

- Sets the attrs to an empty object.
- Sets the attribute re to `/([A-Za-z_][A-Za-z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g`.
- Walks through each match in `rawAttrs.matchAll(attrRe)`:
  - Sets the key to `match[1]`.
  - Sets the value to match[2] ?? match[3] ?? ".
  - Updates `attrs[key] = decodeXmlEntities(val)`.
- Returns the attrs.

*Source: [junit.ts:28–37](../../../../../packages/vibestack/src/testing/junit.ts#L28-L37)*

### `parseJunitXml(xml)`

Zero-dependency JUnit / xUnit XML parser shared by pytest, Swift, and Gradle QA runners.

*Takes `xml` (`string`); returns `ParsedJunitTestCase[]`.*

- Sets the cases to an empty list.
- Sets the testcase re to whether `/<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g`.
- Walks through each match in `xml.matchAll(testcaseRe)`:
  - Calls `parseXmlAttributes(match[1] ?? "")`.
  - Sets the body to match[2] ?? ".
  - Sets the classname to attrs.classname ?? ".
  - Sets the name to attrs.name ?? "test.
  - Sets the file to the attrs' file.
  - Sets the raw time to `Number.parseFloat(attrs.time)` when `attrs.time`, otherwise 0.
  - Sets the duration milliseconds to `Math.round(rawTime * 1000)` when the raw time is a valid number and the raw time is at least 0, otherwise 0.
  - Sets the failure messages to an empty list.
  - Sets the status to "passed".
  - Sets the fail re to whether `/<(failure|error)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g`.
  - Walks through each f match in `body.matchAll(failRe)`:
    - Updates the status to "failed".
    - Calls `parseXmlAttributes(fMatch[2] ?? "")`.
    - Calls `(fAttrs.message ?? "").trim()`.
    - Calls `decodeXmlEntities((fMatch[3] ?? "").trim()).trim()`.
    - Calls `[msg, inner].filter(Boolean).join("\n")`.
    - When the combined exists:
      - Appends the combined to the failure messages.
    - Otherwise:
      - Appends ``${classname ? `${classname}.` : ""}${name} failed`` to the failure messages.
  - If the status is not "failed" and `/` is below `skipped\b/.test(body)`, updates the status to "skipped".
  - Appends `{ classname, name, ...(file ? { file } : {}), status, durat…` to the cases.
- Returns the cases.

*Source: [junit.ts:40–82](../../../../../packages/vibestack/src/testing/junit.ts#L40-L82)*
