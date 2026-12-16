# junit.ts

*Source: [packages/vibestack/src/testing/junit.ts](../../../../../packages/vibestack/src/testing/junit.ts) · TypeScript · rev `56afb07e21ad`*

## Overview

```mermaid
flowchart LR
    parseXmlAttributes["parseXmlAttributes"]
    decodeXmlEntities["decodeXmlEntities"]
    parseJunitXml["parseJunitXml"]
    parseXmlAttributes --> decodeXmlEntities
    parseJunitXml --> parseXmlAttributes
    parseJunitXml --> decodeXmlEntities
```

## Data Shapes & Contracts

### `ParsedJunitTestCase` *(Data Shape)* · [junit.ts:1–8](../../../../../packages/vibestack/src/testing/junit.ts#L1-L8)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **classname** | text | required, read-only |
| **name** | text | required, read-only |
| **file** | text | optional, read-only |
| **status** | "passed", "failed", or "skipped" | required, read-only |
| **durationMs** | number | required, read-only |
| **failureMessages** | list of text | required, read-only |

## Behavior

### `decodeXmlEntities(text)`

*Takes `text` (text); returns text.*

Delegates to `text .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1") .replace(/&#x([0-9a-fA-F]+);/g, (_, …`.

*Source: [junit.ts:10–26](../../../../../packages/vibestack/src/testing/junit.ts#L10-L26)*

### `parseXmlAttributes(rawAttrs)`

*Takes `rawAttrs` (text); returns map from text to text.*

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

*Takes `xml` (text); returns list of `ParsedJunitTestCase`.*

```mermaid
flowchart TD
    s1(["parseJunitXml"])
    s2["Set cases"]
    s1 --> s2
    s3["Set testcase re"]
    s2 --> s3
    s4["For each match in xml.matchAll(testcaseRe)"]
    s3 --> s4
    s5(["Return cases"])
    s4 --> s5
```

- Sets the cases to an empty list.
- Sets the testcase re to `/<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g`.
- Walks through each match in `xml.matchAll(testcaseRe)`:
  - Calls `parseXmlAttributes(match[1] ?? "")`.
  - Sets the body to match[2] ?? ".
  - Sets the classname to attrs.classname ?? ".
  - Sets the name to attrs.name ?? "test.
  - Sets the file to the attrs' file.
  - Sets the raw time to `Number.parseFloat(attrs.time)` when `attrs.time`, otherwise 0.
  - Sets the duration milliseconds to `Math.round(rawTime * 1000)` when the raw time is finite and the raw time is at least 0, otherwise 0.
  - Sets the failure messages to an empty list.
  - Sets the status to "passed".
  - Sets the fail re to whether `/<(failure|error)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g`.
  - Walks through each f match in `body.matchAll(failRe)`:
    - Updates the status to "failed".
    - Calls `parseXmlAttributes(fMatch[2] ?? "")`.
    - Trims whitespace from `(fAttrs.message ?? "")`.
    - Trims whitespace from `decodeXmlEntities((fMatch[3] ?? "").trim())`.
    - Joins `[msg, inner].filter(Boolean)` with "\n".
    - When the combined exists:
      - Appends the combined to the failure messages.
    - Otherwise:
      - Appends ``${classname ? `${classname}.` : ""}${name} failed`` to the failure messages.
  - If the status is not "failed" and `/` is below `skipped\b/.test(body)`, updates the status to "skipped".
  - Appends an object containing `classname`, `file`, and `status` to the cases.
- Returns the cases.

*Source: [junit.ts:40–82](../../../../../packages/vibestack/src/testing/junit.ts#L40-L82)*
