# Module Specification: `junit.ts`

- **Source:** `packages/vibestack/src/testing/junit.ts` (TypeScript, rev `56afb07e21ad`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `ParsedJunitTestCase` | readonly `classname: string`, readonly `name: string`, readonly `file?: string`, readonly `status: "passed" \| "failed" \| "skipped"`, readonly `durationMs: number`, readonly `failureMessages: readonly string[]` | `junit.ts:L1-L8` |

## Behaviors

### `decodeXmlEntities` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1") .replace(/&#x([0-9a-fA-F]+);/g, (_, …`.

<details>
<summary>Details & Provenance (`junit.ts:L10-L26`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/testing/junit.ts:10-26` (offsets `253..873`, hash `2a808a326373`)

</details>

### `parseXmlAttributes` (function)

- **Inputs:** `rawAttrs: string`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Sets `attrs` to `{}`.
2. Sets `attrRe` to `/([A-Za-z_][A-Za-z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g`.
3. **Loops (for-of)** over `const match of rawAttrs.matchAll(attrRe)`:
   1. Sets `key` to `match[1]`.
   2. Sets `val` to `match[2] ?? match[3] ?? ""`.
   3. Mutates state: attrs[key] = decodeXmlEntities(val).
4. Returns `attrs`.

<details>
<summary>Details & Provenance (`junit.ts:L28-L37`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/testing/junit.ts:28-37` (offsets `875..1254`, hash `9537d684673d`)

</details>

### `parseJunitXml` (exported function)

- **Author intent (jsdoc):** Zero-dependency JUnit / xUnit XML parser shared by pytest, Swift, and Gradle QA runners.
- **Inputs:** `xml: string`
- **Contract (declared/inferred):** Returns `ParsedJunitTestCase[]`

**Execution sequence:**
1. Sets `cases` to `[]`.
2. Sets `testcaseRe` to `/<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g`.
3. **Loops (for-of)** over `const match of xml.matchAll(testcaseRe)`:
   1. Stores as `attrs`: Calls `parseXmlAttributes(match[1] ?? "")`.
   2. Sets `body` to `match[2] ?? ""`.
   3. Sets `classname` to `attrs.classname ?? ""`.
   4. Sets `name` to `attrs.name ?? "test"`.
   5. Sets `file` to `attrs.file`.
   6. Sets `rawTime` to `attrs.time ? Number.parseFloat(attrs.time) : 0`.
   7. Sets `durationMs` to `Number.isFinite(rawTime) && rawTime >= 0 ? Math.round(rawTime * 1000) : 0`.
   8. Sets `failureMessages` to `[]`.
   9. Sets `status` to `"passed"`.
   10. Sets `failRe` to `/<(failure|error)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g`.
   11. **Loops (for-of)** over `const fMatch of body.matchAll(failRe)`:
      1. Mutates state: status = "failed".
      2. Stores as `fAttrs`: Calls `parseXmlAttributes(fMatch[2] ?? "")`.
      3. Stores as `msg`: Calls `(fAttrs.message ?? "").trim()`.
      4. Stores as `inner`: Calls `decodeXmlEntities((fMatch[3] ?? "").trim()).trim()`.
      5. Stores as `combined`: Calls `[msg, inner].filter(Boolean).join("\n")`.
      6. **If** `combined`:
         1. Calls `failureMessages.push(combined)`.
         **Otherwise:**
            1. Calls `failureMessages.push(`${classname ? `${classname}.` : ""}${name} failed`)`.
   12. **If** `status !== "failed" && /<skipped\b/.test(body)`:
      1. Mutates state: status = "skipped".
   13. Calls `cases.push({ classname, name, ...(file ? { file } : {}), status, durationMs, failureMes…`.
4. Returns `cases`.

<details>
<summary>Details & Provenance (`junit.ts:L40-L82`, status: explained)</summary>

- Raw return type: `ParsedJunitTestCase[]`
- Source span: `packages/vibestack/src/testing/junit.ts:40-82` (offsets `1352..2853`, hash `f93f260a54c5`)

</details>
