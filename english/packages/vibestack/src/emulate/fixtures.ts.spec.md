# fixtures.ts

*Source: [packages/vibestack/src/emulate/fixtures.ts](../../../../../packages/vibestack/src/emulate/fixtures.ts) · TypeScript · rev `e5aa5d8a9f9d`*

## Overview

```mermaid
flowchart LR
    extractRequestText["extractRequestText"]
    collectTextParts["collectTextParts"]
    summarizeRequest["summarizeRequest"]
    extractPath["extractPath"]
    extractModel["extractModel"]
    extractTools["extractTools"]
    createCannedMatcher["createCannedMatcher"]
    extractTurn["extractTurn"]
    describeRule["describeRule"]
    UnmatchedCannedRequestError["UnmatchedCannedRequestError"]
    crc32["crc32"]
    CRC32_TABLE["CRC32_TABLE"]
    makePngChunk["makePngChunk"]
    createPngFixture["createPngFixture"]
    PNG_SIGNATURE["PNG_SIGNATURE"]
    createWavFixture["createWavFixture"]
    pcm16Tone["pcm16Tone"]
    buildWavFromMonoPcm["buildWavFromMonoPcm"]
    createVoiceTranscriptMap["createVoiceTranscriptMap"]
    sha256Hex["sha256Hex"]
    extractWavTranscriptTag["extractWavTranscriptTag"]
    extractRequestText --> collectTextParts
    summarizeRequest --> extractPath
    summarizeRequest --> extractModel
    summarizeRequest --> extractTools
    summarizeRequest --> extractRequestText
    createCannedMatcher --> extractTurn
    createCannedMatcher --> extractRequestText
    createCannedMatcher --> extractModel
    createCannedMatcher --> extractPath
    createCannedMatcher --> extractTools
    createCannedMatcher --> describeRule
    createCannedMatcher --> UnmatchedCannedRequestError
    createCannedMatcher --> summarizeRequest
    crc32 --> CRC32_TABLE
    makePngChunk --> crc32
    createPngFixture --> PNG_SIGNATURE
    createPngFixture --> makePngChunk
    createWavFixture --> pcm16Tone
    createWavFixture --> buildWavFromMonoPcm
    createVoiceTranscriptMap --> pcm16Tone
    createVoiceTranscriptMap --> buildWavFromMonoPcm
    createVoiceTranscriptMap --> sha256Hex
    createVoiceTranscriptMap --> extractWavTranscriptTag
```

## Data Shapes & Contracts

### `CannedMatchContext` *(Data Shape)* · [fixtures.ts:10–17](../../../../../packages/vibestack/src/emulate/fixtures.ts#L10-L17)

Context passed into canned matcher predicates and response factories.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **callCount** | number | required, read-only |
| **turn** | number | required, read-only |
| **ruleCallCount** | number | required, read-only |

### `CannedSseChunk` *(Data Shape)* · [fixtures.ts:20–24](../../../../../packages/vibestack/src/emulate/fixtures.ts#L20-L24)

Single SSE chunk emitted by {@link formatCannedSseStream}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **event** | text | optional, read-only |
| **id** | text | optional, read-only |
| **data** | any value | required, read-only |

### `CannedRule` *(Data Shape)* · [fixtures.ts:27–48](../../../../../packages/vibestack/src/emulate/fixtures.ts#L27-L48)

Rule definition for {@link createCannedMatcher}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | optional, read-only |
| **match** | function returning yes/no flag | optional, read-only |
| **textContains** | text or list of text | optional, read-only |
| **caseSensitive** | yes/no flag | optional, read-only |
| **model** | text or `RegExp` | optional, read-only |
| **tool** | text | optional, read-only |
| **path** | text or `RegExp` | optional, read-only |
| **turn** | number or function returning `boolean)` | optional, read-only |
| **callCount** | number or function returning `boolean)` | optional, read-only |
| **respond** | `TRes` or function returning `TRes)` | optional, read-only |
| **sequence** | function returning list of `TRes))` | optional, read-only |

### `CannedMatcherOptions` *(Data Shape)* · [fixtures.ts:51–59](../../../../../packages/vibestack/src/emulate/fixtures.ts#L51-L59)

Options for {@link createCannedMatcher}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **rules** | list of `CannedRule<TReq, TRes>` | required, read-only |
| **strict** | yes/no flag | optional, read-only |
| **fallback** | function returning `TRes` | optional, read-only |
| **name** | text | optional, read-only |

### `CannedMatchRecord` *(Data Shape)* · [fixtures.ts:62–67](../../../../../packages/vibestack/src/emulate/fixtures.ts#L62-L67)

Recorded hit produced by {@link CannedMatcher.match}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **callCount** | number | required, read-only |
| **turn** | number | required, read-only |
| **ruleId** | text | required, read-only |
| **req** | `TReq` | required, read-only |

### `CannedMatcher` *(Data Shape)* · [fixtures.ts:70–75](../../../../../packages/vibestack/src/emulate/fixtures.ts#L70-L75)

Stateful deterministic request-to-response rule matcher.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **match** | `TRes` | required |
| **reset** | nothing | required |
| **callCount** | number | required, read-only |
| **calls** | list of `CannedMatchRecord<TReq>` | required, read-only |

### `UnmatchedCannedRequestError` *(Class)* · [fixtures.ts:78–91](../../../../../packages/vibestack/src/emulate/fixtures.ts#L78-L91)

Error thrown by {@link createCannedMatcher} when `strict: true` and no rule matches.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **requestSummary** | text | required, read-only |
| **availableRules** | list of text | required, read-only |

### `PngFixtureOptions` *(Data Shape)* · [fixtures.ts:367–374](../../../../../packages/vibestack/src/emulate/fixtures.ts#L367-L374)

Options for {@link createPngFixture}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **width** | number | optional, read-only |
| **height** | number | optional, read-only |
| **rgba** | `[number, number, number, number]` | optional, read-only |
| **grid** | yes/no flag | optional, read-only |

### `Pcm16ToneOptions` *(Data Shape)* · [fixtures.ts:431–436](../../../../../packages/vibestack/src/emulate/fixtures.ts#L431-L436)

Options for {@link pcm16Tone}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **durationMs** | number | optional, read-only |
| **sampleRate** | number | optional, read-only |
| **frequencyHz** | number | optional, read-only |
| **amplitude** | number | optional, read-only |

### `WavFixtureOptions` *(Data Shape)* · [fixtures.ts:463–467](../../../../../packages/vibestack/src/emulate/fixtures.ts#L463-L467)

Options for {@link createWavFixture}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **channels** | number | optional, read-only |
| **transcriptTag** | text | optional, read-only |

### `VoiceTranscriptEntry` *(Data Shape)* · [fixtures.ts:570–576](../../../../../packages/vibestack/src/emulate/fixtures.ts#L570-L576)

Entry returned by {@link VoiceTranscriptMap.register}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **transcript** | text | required, read-only |
| **wav** | `Buffer` | required, read-only |
| **pcm** | `Buffer` | required, read-only |
| **wavHash** | text | required, read-only |
| **pcmHash** | text | required, read-only |

### `VoiceTranscriptMap` *(Data Shape)* · [fixtures.ts:579–585](../../../../../packages/vibestack/src/emulate/fixtures.ts#L579-L585)

Deterministic bidirectional STT/TTS lookup table without heavy ML models.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **register** | `VoiceTranscriptEntry` | required |
| **synthesize** | `Buffer` | required |
| **transcribe** | optional text | required |
| **entries** | `{ readonly transcript: string; readonly wavHash: string; reado…` | required |
| **clear** | nothing | required |

## Behavior

### `collectTextParts(value, out)`

*Takes `value` and `out` (list of text).*

```mermaid
flowchart TD
    s1(["collectTextParts"])
    s2{"the value is a string?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4{"the value is an array?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["asRecord(value)"]
    s4 --> s6
    s7{"the object is missing?"}
    s6 --> s7
    s8["Return void"]
    s7 -- "Yes" --> s8
    s9["For each field in [text, content, prompt, inp…"]
    s7 --> s9
    s10{"the object's messages is an array?"}
    s9 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12{"the object's body is present?"}
    s10 --> s12
    s13["collectTextParts(obj.body, out)"]
    s12 -- "Yes" --> s13
```

- When the value is a string:
  - If the value exists, appends the value to the out.
  - Returns.
- When the value is an array:
  - Walks through each item in the value:
    - Calls `collectTextParts(item, out)`.
  - Returns.
- Calls `asRecord(value)`.
- Returns if the object is missing.
- Walks through each field in `["text", "content", "prompt", "input", "query", "message", …`:
  - If `field in obj`, calls `collectTextParts(obj[field], out)`.
- When the object's messages is an array:
  - Walks through each message in the object's messages:
    - Calls `collectTextParts(msg, out)`.
- If the object's body is present, calls `collectTextParts(obj.body, out)`.

*Source: [fixtures.ts:93–111](../../../../../packages/vibestack/src/emulate/fixtures.ts#L93-L111)*

### `extractRequestText(req)`

*Takes `req`; returns text.*

Sets the parts to an empty list, calls `collectTextParts(req, parts)`, and joins `parts` with "\n".

*Source: [fixtures.ts:113–117](../../../../../packages/vibestack/src/emulate/fixtures.ts#L113-L117)*

### `extractModel(req)`

*Takes `req`; returns optional text.*

- Calls `asRecord(req)`.
- Returns nothing (`undefined`) if the object is missing.
- Returns the object's model if the object's model is a string.
- Calls `asRecord(obj.body)`.
- Returns whether `typeof body?.model` is `"string" ? body.model : undefined`.

*Source: [fixtures.ts:119–125](../../../../../packages/vibestack/src/emulate/fixtures.ts#L119-L125)*

### `extractPath(req)`

*Takes `req`; returns optional text.*

```mermaid
flowchart TD
    s1(["extractPath"])
    s2["asRecord(req)"]
    s1 --> s2
    s3{"the object is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5{"the object's pathname is a string?"}
    s3 --> s5
    s6["Return obj.pathname"]
    s5 -- "Yes" --> s6
    s7{"the object's path is a string?"}
    s5 --> s7
    s8["Return obj.path"]
    s7 -- "Yes" --> s8
    s9{"the object's URL is a string?"}
    s7 --> s9
    s10["Return obj.url"]
    s9 -- "Yes" --> s10
    s11(["Return undefined"])
    s9 --> s11
```

- Calls `asRecord(req)`.
- Returns nothing (`undefined`) if the object is missing.
- Returns the object's pathname if the object's pathname is a string.
- Returns the object's path if the object's path is a string.
- Returns the object's URL when the object's URL is a string, otherwise returns nothing (`undefined`).

*Source: [fixtures.ts:127–134](../../../../../packages/vibestack/src/emulate/fixtures.ts#L127-L134)*

### `extractTools(req)`

*Takes `req`; returns list of text.*

```mermaid
flowchart TD
    s1(["extractTools"])
    s2["Set names"]
    s1 --> s2
    s3["Set inspect(obj)"]
    s2 --> s3
    s4["asRecord(req)"]
    s3 --> s4
    s5["inspect(top)"]
    s4 --> s5
    s6["inspect(asRecord(top?.body))"]
    s5 --> s6
    s7(["Return [...names]"])
    s6 --> s7
```

- Sets the names to `new Set<string>()`.
- Helper **`inspect(obj)`:**
  - Returns if the object is missing.
  - If the object's tool is a string, adds the object's tool to the names.
  - When the object's tools is an array:
    - Walks through each entry in the object's tools:
      - When the entry is a string:
        - Adds the entry to the names.
      - Otherwise:
        - Calls `asRecord(entry)`.
        - If `typeof rec?.name` is "string", adds the rec's name to the names.
        - Calls `asRecord(rec?.function)`.
        - If `typeof fn?.name` is "string", adds the function's name to the names.
  - When the object's messages is an array:
    - Walks through each message in the object's messages:
      - Calls `asRecord(msg)`.
      - When the rec exists:
        - If the rec's role is "tool" and the rec's name is a string, adds the rec's name to the names.
        - When the rec's tool calls is an array:
          - Walks through each call in the rec's tool calls:
            - Calls `asRecord(asRecord(call)?.function)`.
            - If `typeof fn?.name` is "string", adds the function's name to the names.
- Calls `asRecord(req)`.
- Calls `inspect(top)`.
- Calls `inspect(asRecord(top?.body))`.
- Returns `[...names]`.

*Source: [fixtures.ts:136–171](../../../../../packages/vibestack/src/emulate/fixtures.ts#L136-L171)*

### `extractTurn(req, callCount)`

*Takes `req` and `callCount` (number); returns number.*

Calls `asRecord(req)`, then returns the object's turn when `typeof obj?.turn` is "number" and the object's turn is finite, otherwise returns the call count.

*Source: [fixtures.ts:173–177](../../../../../packages/vibestack/src/emulate/fixtures.ts#L173-L177)*

### `describeRule(rule, index)`

*Takes `rule` (`CannedRule<TReq, TRes>`) and `index` (number); returns text.*

```mermaid
flowchart TD
    s1(["describeRule"])
    s2{"rule.id?"}
    s1 --> s2
    s3["Return rule.id"]
    s2 -- "Yes" --> s3
    s4["Set parts"]
    s2 --> s4
    s5{"the rule's path is present?"}
    s4 --> s5
    s6["Appends path=${String(rule.path)} to parts"]
    s5 -- "Yes" --> s6
    s7{"the rule's model is present?"}
    s5 --> s7
    s8["Appends model=${String(rule.model)} to parts"]
    s7 -- "Yes" --> s8
    s9{"the rule's tool is present?"}
    s7 --> s9
    s10["Appends tool=${rule.tool} to parts"]
    s9 -- "Yes" --> s10
    s11{"the rule's text contains is present?"}
    s9 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13{"the rule's turn is present?"}
    s11 --> s13
    s14["Appends turn=${typeof rule.turn === functio…"]
    s13 -- "Yes" --> s14
    s15{"the rule's call count is present?"}
    s13 --> s15
    s16["Appends callCount=${typeof rule.callCount =…"]
    s15 -- "Yes" --> s16
    s17{"rule.match?"}
    s15 --> s17
    s18["Appends match=fn to parts"]
    s17 -- "Yes" --> s18
    s19(["Return parts.length 0 ? rule[${index}](${p…"])
    s17 --> s19
```

- Returns the rule's ID if `rule.id`.
- Sets the parts to an empty list.
- If the rule's path is present, appends ``path=${String(rule.path)}`` to the parts.
- If the rule's model is present, appends ``model=${String(rule.model)}`` to the parts.
- If the rule's tool is present, appends ``tool=${rule.tool}`` to the parts.
- When the rule's text contains is present:
  - Sets the needles to the rule's text contains when the rule's text contains is an array, otherwise `[rule.textContains]`.
  - Appends ``textContains=${JSON.stringify(needles)}`` to the parts.
- If the rule's turn is present, appends ``turn=${typeof rule.turn === "function" ? "<fn>" : String(r…` to the parts.
- If the rule's call count is present, appends ``callCount=${typeof rule.callCount === "function" ? "<fn>" …` to the parts.
- If `rule.match`, appends "match=<fn>" to the parts.
- Returns whether the parts' length exceeds `0 ? `rule[${index}](${parts.join(", ")})` : `rule[${index}]``.

*Source: [fixtures.ts:179–195](../../../../../packages/vibestack/src/emulate/fixtures.ts#L179-L195)*

### `summarizeRequest(req, callCount, turn)`

*Takes `req`, `callCount` (number), and `turn` (number); returns text.*

```mermaid
flowchart TD
    s1(["summarizeRequest"])
    s2["Set parts"]
    s1 --> s2
    s3["extractPath(req)"]
    s2 --> s3
    s4{"the request path exists?"}
    s3 --> s4
    s5["Appends path=${JSON.stringify(reqPath)} to …"]
    s4 -- "Yes" --> s5
    s6["extractModel(req)"]
    s4 --> s6
    s7{"the model exists?"}
    s6 --> s7
    s8["Appends model=${JSON.stringify(model)} to p…"]
    s7 -- "Yes" --> s8
    s9["extractTools(req)"]
    s7 --> s9
    s10{"the tools is non-empty?"}
    s9 --> s10
    s11["Appends tools=${JSON.stringify(tools)} to p…"]
    s10 -- "Yes" --> s11
    s12["Trims whitespace from extractRequestText(req)"]
    s10 --> s12
    s13{"the text exists?"}
    s12 --> s13
    s14["Handle branch"]
    s13 -- "Yes" --> s14
    s15["Joins parts with ,"]
    s13 --> s15
```

- Sets the parts to `[`callCount=${callCount}`, `turn=${turn}`]`.
- Calls `extractPath(req)`.
- If the request path exists, appends ``path=${JSON.stringify(reqPath)}`` to the parts.
- Calls `extractModel(req)`.
- If the model exists, appends ``model=${JSON.stringify(model)}`` to the parts.
- Calls `extractTools(req)`.
- If the tools is non-empty, appends ``tools=${JSON.stringify(tools)}`` to the parts.
- Trims whitespace from `extractRequestText(req)`.
- When the text exists:
  - Sets the preview to ``${text.slice(0, 120)}...`` when the text's length exceeds 120, otherwise the text.
  - Appends ``text=${JSON.stringify(preview)}`` to the parts.
- Joins `parts` with ", ".

*Source: [fixtures.ts:197–211](../../../../../packages/vibestack/src/emulate/fixtures.ts#L197-L211)*

### `matchesStringOrRegExp(pattern, value)`

*Takes `pattern` (text or `RegExp`) and `value` (optional text); returns yes/no flag.*

Returns false if the value is missing, returns whether the value is the pattern if the pattern is a string, updates `pattern.lastIndex = 0`, and delegates to `pattern.test(value)`.

*Source: [fixtures.ts:213–218](../../../../../packages/vibestack/src/emulate/fixtures.ts#L213-L218)*

### `createCannedMatcher(options)`

Create a deterministic rule-table matcher for LLM/tool/API QA fixtures.

*Takes `options` (`CannedMatcherOptions<TReq, TRes>`); returns `CannedMatcher<TReq, TRes>`.*

- Sets the strict to the options' strict (falling back to true).
- Sets the matcher name to options.name ?? "canned.
- Sets the total calls to 0.
- Sets the rule hits to `new Map<number, number>()`.
- Sets the call history to an empty list.
- Helper **`evalResponder(responder, req, ctx)`** — Returns `typeof responder === "function" ? (responder as (r: TReq, c: CannedMatchContext) => TRes)…`.
- **`reset()`:**
  - Updates the total calls to 0.
  - Calls `ruleHits.clear()`.
  - Updates `callHistory.length = 0`.
- **`match(req)`:**
  - Sets the next call to `totalCalls + 1`.
  - Calls `extractTurn(req, nextCall)`.
  - Calls `extractRequestText(req)`.
  - Calls `extractModel(req)`.
  - Calls `extractPath(req)`.
  - Calls `extractTools(req)`.
  - For let i = 0; i < options.rules.length; i += 1:
    - Sets the rule to `options.rules[i]`.
    - Sets the prior hits to `ruleHits.get(i)` (falling back to 0).
    - Sets the ctx to an object containing `callCount` and `turn`.
    - When `!(rule.path !== undefined && !matchesStringOrRegExp(rule.path, reqPath))`:
      - When `!(rule.model !== undefined && !matchesStringOrRegExp(rule.model, reqModel))`:
        - When `!(rule.tool !== undefined && !reqTools.includes(rule.tool))`:
          - When the rule's turn is present:
            - Sets the ok to `rule.turn(turn)` when the rule's turn is a function, otherwise whether the rule's turn is the turn.
            - If the ok is missing, skips to the next iteration.
          - When the rule's call count is present:
            - Sets the ok to `rule.callCount(nextCall)` when the rule's call count is a function, otherwise `rule.callCount ==…`.
            - If the ok is missing, skips to the next iteration.
          - When the rule's text contains is present:
            - Sets the needles to the rule's text contains when the rule's text contains is an array, otherwise `[rule.textContains]`.
            - Sets the haystack to the request text when `rule.caseSensitive`, otherwise `reqText.toLowerCase()`.
            - Checks whether every item in the needles satisfies `haystack.includes(rule.caseSensitive ? needle :…`.
            - If the all found is missing, skips to the next iteration.
          - When `!(rule.match && !rule.match(req, ctx))`:
            - Updates the total calls to the next call.
            - Saves `i` in the rule hits.
            - Calls `describeRule(rule, i)`.
            - Appends `{ callCount: nextCall, turn, ruleId, req }` to the call history.
            - If the rule's respond is present, delegates to `evalResponder(rule.respond, req, ctx)`.
            - When `rule.sequence` and the rule's sequence is non-empty:
              - Takes the smaller of `priorHits` and `rule.sequence.length - 1`.
              - Delegates to `evalResponder(rule.sequence[idx]!, req, ctx)`.
            - Throws an error.
  - When the strict exists:
    - Transforms each item of the options' rules.
    - Throws `UnmatchedCannedRequestError`.
  - Updates the total calls to the next call.
  - Sets the ctx to `{ callCount: nextCall, turn, ruleCallCount: 1 }`.
  - Appends an object containing `callCount`, `turn`, and `req` to the call history.
  - If `options.fallback`, delegates to `options.fallback(req, ctx)`.
  - Returns nothing (`undefined`).

*Source: [fixtures.ts:221–313](../../../../../packages/vibestack/src/emulate/fixtures.ts#L221-L313)*

### `formatCannedSseStream(chunks, options?)`

Serialize an ordered sequence of SSE chunks into an `text/event-stream` wire payload (optionally terminated with `[DONE]`).

*Takes `chunks` (list of `CannedSseChunk`) and optional `options` (`{ readonly doneSentinel?: boolean }`); returns text.*

- Sets the out to "".
- Walks through each chunk in the chunks:
  - Updates `out += formatSseFrame(chunk)`.
- If `options?.doneSentinel`, updates `out += formatSseFrame({ data: "[DONE]" })`.
- Returns the out.

*Source: [fixtures.ts:316–325](../../../../../packages/vibestack/src/emulate/fixtures.ts#L316-L325)*

### `PNG_SIGNATURE`

--------------------------------------------------------------------------- 2. Deterministic valid PNG generator (zero external deps, node:zlib + CRC32) ---------------------------------------------------------------------------

Calls `Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])`.

*Source: [fixtures.ts:331](../../../../../packages/vibestack/src/emulate/fixtures.ts#L331)*

### `CRC32_TABLE`

*Returns `Uint32Array<ArrayBuffer>`.*

Calls `(() => { const table = new Uint32Array(256); for (let n = 0; n < 256; n += 1) { let c =…`.

*Source: [fixtures.ts:333–343](../../../../../packages/vibestack/src/emulate/fixtures.ts#L333-L343)*

### `crc32(buffers)`

Compute standard IEEE 802.3 CRC-32 checksum over one or more buffers.

*Takes `buffers` (list of `Uint8Array`); returns number.*

- Sets the crc to `0xffffffff`.
- Walks through each buf in the buffers:
  - For let i = 0; i < buf.length; i += 1:
    - Updates the crc to whether `CRC32_TABLE[(crc ^ buf[i]!) & 0xff]! ^ (crc >>> 8)`.
- Returns whether `(crc ^ 0xffffffff) >>> 0`.

*Source: [fixtures.ts:346–354](../../../../../packages/vibestack/src/emulate/fixtures.ts#L346-L354)*

### `makePngChunk(type, data)`

*Takes `type` (text) and `data` (`Uint8Array`); returns `Buffer`.*

- Calls `Buffer.from(type, "ascii")`.
- Throws an error (`PNG chunk type must be 4 ASCII bytes, got "${type}"`) if the type buf's byte length is not 4.
- Calls `Buffer.alloc(4)`.
- Calls `lenBuf.writeUInt32BE(data.byteLength, 0)`.
- Calls `Buffer.alloc(4)`.
- Calls `crcBuf.writeUInt32BE(crc32([typeBuf, data]), 0)`.
- Delegates to `Buffer.concat([lenBuf, typeBuf, data, crcBuf])`.

*Source: [fixtures.ts:356–364](../../../../../packages/vibestack/src/emulate/fixtures.ts#L356-L364)*

### `createPngFixture(options?)`

Generate a 100% spec-compliant valid PNG image buffer using `node:zlib` `deflateSync` + CRC-32.

*Takes optional `options` (`PngFixtureOptions`); returns `Buffer`.*

```mermaid
flowchart TD
    s1(["createPngFixture"])
    s2["Set width"]
    s1 --> s2
    s3["Set height"]
    s2 --> s3
    s4{"the width is not an integer or the width is…?"}
    s3 --> s4
    s5["Fail: an error (PNG width must be an intege…"]
    s4 -- "Yes" --> s5
    s6{"the height is not an integer or the height …?"}
    s4 --> s6
    s7["Fail: an error (PNG height must be an integ…"]
    s6 -- "Yes" --> s7
    s8["Set rgba"]
    s6 --> s8
    s9["takes the larger of 0 and Math.min(255, Math.…"]
    s8 --> s9
    s10["takes the larger of 0 and Math.min(255, Math.…"]
    s9 --> s10
    s11["takes the larger of 0 and Math.min(255, Math.…"]
    s10 --> s11
    s12["takes the larger of 0 and Math.min(255, Math.…"]
    s11 --> s12
    s13["Set grid"]
    s12 --> s13
    s14["Buffer.alloc(13)"]
    s13 --> s14
    s15["ihdr.writeUInt32BE(width, 0)"]
    s14 --> s15
    s16["ihdr.writeUInt32BE(height, 4)"]
    s15 --> s16
    s17["ihdr[8] = 8"]
    s16 --> s17
    s18["ihdr[9] = 6"]
    s17 --> s18
    s19["ihdr[10] = 0"]
    s18 --> s19
    s20["ihdr[11] = 0"]
    s19 --> s20
    s21["ihdr[12] = 0"]
    s20 --> s21
    s22["Set stride"]
    s21 --> s22
    s23["Buffer.alloc(stride * height)"]
    s22 --> s23
    s24["For let y = 0; y height; y += 1"]
    s23 --> s24
    s25["deflateSync(raw)"]
    s24 --> s25
```

- Sets the width to `options?.width` (falling back to 16).
- Sets the height to `options?.height` (falling back to 16).
- Throws an error (`PNG width must be an integer between 1 and 4096, got ${width}`) if the width is not an integer or the width is below 1 or the width exceeds 4096.
- Throws an error (`PNG height must be an integer between 1 and 4096, got ${height}`) if the height is not an integer or the height is below 1 or the height exceeds 4096.
- Sets the rgba to `options?.rgba` (falling back to `[64, 128, 224, 255]`).
- Takes the larger of `0` and `Math.min(255, Math.round(rgba[0]))`.
- Takes the larger of `0` and `Math.min(255, Math.round(rgba[1]))`.
- Takes the larger of `0` and `Math.min(255, Math.round(rgba[2]))`.
- Takes the larger of `0` and `Math.min(255, Math.round(rgba[3]))`.
- Sets the grid to `options?.grid` (falling back to false).
- Calls `Buffer.alloc(13)`.
- Calls `ihdr.writeUInt32BE(width, 0)`.
- Calls `ihdr.writeUInt32BE(height, 4)`.
- Updates `ihdr[8] = 8`.
- Updates `ihdr[9] = 6`.
- Updates `ihdr[10] = 0`.
- Updates `ihdr[11] = 0`.
- Updates `ihdr[12] = 0`.
- Sets the stride to `1 + width * 4`.
- Calls `Buffer.alloc(stride * height)`.
- For let y = 0; y < height; y += 1:
  - Sets the row start to `y * stride`.
  - Updates `raw[rowStart] = 0`.
  - For let x = 0; x < width; x += 1:
    - Sets the px to `rowStart + 1 + x * 4`.
    - Sets the on grid to whether the grid exists and `x` is 0 or `y` is 0 or `x % 16` is 0 or `y % 16` is 0.
    - Updates `raw[px] = onGrid ? Math.max(0, r - 28) : r`.
    - Updates `raw[px + 1] = onGrid ? Math.max(0, g - 28) : g`.
    - Updates `raw[px + 2] = onGrid ? Math.max(0, b - 28) : b`.
    - Updates `raw[px + 3] = a`.
- Calls `deflateSync(raw)`.
- Delegates to `Buffer.concat([ PNG_SIGNATURE, makePngChunk("IHDR", ihdr), makePngChunk("IDAT", compres…`.

*Source: [fixtures.ts:377–424](../../../../../packages/vibestack/src/emulate/fixtures.ts#L377-L424)*

### `pcm16Tone(options?)`

Generate mono signed 16-bit little-endian PCM audio bytes for a deterministic sine tone.

*Takes optional `options` (`Pcm16ToneOptions`); returns `Buffer`.*

```mermaid
flowchart TD
    s1(["pcm16Tone"])
    s2["Set duration milliseconds"]
    s1 --> s2
    s3["Set sample rate"]
    s2 --> s3
    s4["Set frequency hz"]
    s3 --> s4
    s5["takes the larger of 0 and Math.min(1, options…"]
    s4 --> s5
    s6{"the duration milliseconds is not finite or …?"}
    s5 --> s6
    s7["Fail: an error (durationMs must be a positi…"]
    s6 -- "Yes" --> s7
    s8{"the sample rate is not an integer or the sa…?"}
    s6 --> s8
    s9["Fail: an error"]
    s8 -- "Yes" --> s9
    s10["takes the larger of 1 and Math.round((sampleR…"]
    s8 --> s10
    s11["Buffer.alloc(totalSamples * 2)"]
    s10 --> s11
    s12["Set scale"]
    s11 --> s12
    s13["For let i = 0; i totalSamples; i += 1"]
    s12 --> s13
    s14(["Return pcm"])
    s13 --> s14
```

- Sets the duration milliseconds to `options?.durationMs` (falling back to 250).
- Sets the sample rate to `options?.sampleRate` (falling back to `16_000`).
- Sets the frequency hz to `options?.frequencyHz` (falling back to 440).
- Takes the larger of `0` and `Math.min(1, options?.amplitude ?? 0.25)`.
- Throws an error (`durationMs must be a positive number, got ${durationMs}`) if the duration milliseconds is not finite or the duration milliseconds is at most 0.
- Throws an error if the sample rate is not an integer or the sample rate is below `1_000` or the sample rate exceeds `192_000`.
- Takes the larger of `1` and `Math.round((sampleRate * durationMs) / 1000)`.
- Calls `Buffer.alloc(totalSamples * 2)`.
- Sets the scale to `amplitude * 32_767`.
- For let i = 0; i < totalSamples; i += 1:
  - Sets the sample to 0 when the frequency hz is at most 0, otherwise `Math.round(Math.sin((2 * Math.PI * frequencyHz * i) / sample…`.
  - Calls `pcm.writeInt16LE(Math.max(-32_768, Math.min(32_767, sample)), i * 2)`.
- Returns the pcm.

*Source: [fixtures.ts:439–460](../../../../../packages/vibestack/src/emulate/fixtures.ts#L439-L460)*

### `buildInfoListChunk(transcriptTag)`

*Takes `transcriptTag` (text); returns `Buffer`.*

- Calls `Buffer.from(`${transcriptTag}\0`, "utf8")`.
- Sets the pad to 1 when `textBytes.byteLength % 2` is 1, otherwise 0.
- Calls `Buffer.alloc(8 + textBytes.byteLength + pad)`.
- Calls `icmt.write("ICMT", 0, "ascii")`.
- Calls `icmt.writeUInt32LE(textBytes.byteLength, 4)`.
- Calls `textBytes.copy(icmt, 8)`.
- Calls `Buffer.concat([Buffer.from("INFO", "ascii"), icmt])`.
- Calls `Buffer.alloc(8)`.
- Calls `listHeader.write("LIST", 0, "ascii")`.
- Calls `listHeader.writeUInt32LE(listPayload.byteLength, 4)`.
- Delegates to `Buffer.concat([listHeader, listPayload])`.

*Source: [fixtures.ts:469–482](../../../../../packages/vibestack/src/emulate/fixtures.ts#L469-L482)*

### `buildWavFromMonoPcm(monoPcm, options?)`

*Takes `monoPcm` (`Buffer`) and optional `options` (`WavFixtureOptions`); returns `Buffer`.*

```mermaid
flowchart TD
    s1(["buildWavFromMonoPcm"])
    s2["Set sample rate"]
    s1 --> s2
    s3["Set channels"]
    s2 --> s3
    s4{"the channels is not an integer or the chann…?"}
    s3 --> s4
    s5["Fail: an error (channels must be 1 or 2, go…"]
    s4 -- "Yes" --> s5
    s6["Set pcm"]
    s4 --> s6
    s7{"the channels is 2?"}
    s6 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9["Set bits per sample"]
    s7 --> s9
    s10["Set block align"]
    s9 --> s10
    s11["Set byte rate"]
    s10 --> s11
    s12["Set data pad"]
    s11 --> s12
    s13["Set info chunk"]
    s12 --> s13
    s14["Buffer.alloc(24)"]
    s13 --> s14
    s15["fmtChunk.write(fmt , 0, ascii)"]
    s14 --> s15
    s16["fmtChunk.writeUInt32LE(16, 4)"]
    s15 --> s16
    s17["fmtChunk.writeUInt16LE(1, 8)"]
    s16 --> s17
    s18["fmtChunk.writeUInt16LE(channels, 10)"]
    s17 --> s18
    s19["fmtChunk.writeUInt32LE(sampleRate, 12)"]
    s18 --> s19
    s20["fmtChunk.writeUInt32LE(byteRate, 16)"]
    s19 --> s20
    s21["fmtChunk.writeUInt16LE(blockAlign, 20)"]
    s20 --> s21
    s22["fmtChunk.writeUInt16LE(bitsPerSample, 22)"]
    s21 --> s22
    s23["Buffer.alloc(8)"]
    s22 --> s23
    s24["dataHeader.write(data, 0, ascii)"]
    s23 --> s24
    s25["dataHeader.writeUInt32LE(pcm.byteLength, 4)"]
    s24 --> s25
```

- Sets the sample rate to `options?.sampleRate` (falling back to `16_000`).
- Sets the channels to `options?.channels` (falling back to 1).
- Throws an error (`channels must be 1 or 2, got ${channels}`) if the channels is not an integer or the channels is below 1 or the channels exceeds 2.
- Sets the pcm to the mono pcm.
- When the channels is 2:
  - Sets the sample count to `monoPcm.byteLength / 2`.
  - Updates the pcm to `Buffer.alloc(sampleCount * 4)`.
  - For let i = 0; i < sampleCount; i += 1:
    - Calls `monoPcm.readInt16LE(i * 2)`.
    - Calls `pcm.writeInt16LE(sample, i * 4)`.
    - Calls `pcm.writeInt16LE(sample, i * 4 + 2)`.
- Sets the bits per sample to 16.
- Sets the block align to `channels * (bitsPerSample / 8)`.
- Sets the byte rate to `sampleRate * blockAlign`.
- Sets the data pad to `Buffer.alloc(1)` when `pcm.byteLength % 2` is 1, otherwise `Buffer.alloc(0)`.
- Sets the info chunk to `buildInfoListChunk(options.transcriptTag)` when the options' transcript tag is not undefined, otherwise `…`.
- Calls `Buffer.alloc(24)`.
- Calls `fmtChunk.write("fmt ", 0, "ascii")`.
- Calls `fmtChunk.writeUInt32LE(16, 4)`.
- Calls `fmtChunk.writeUInt16LE(1, 8)`.
- Calls `fmtChunk.writeUInt16LE(channels, 10)`.
- Calls `fmtChunk.writeUInt32LE(sampleRate, 12)`.
- Calls `fmtChunk.writeUInt32LE(byteRate, 16)`.
- Calls `fmtChunk.writeUInt16LE(blockAlign, 20)`.
- Calls `fmtChunk.writeUInt16LE(bitsPerSample, 22)`.
- Calls `Buffer.alloc(8)`.
- Calls `dataHeader.write("data", 0, "ascii")`.
- Calls `dataHeader.writeUInt32LE(pcm.byteLength, 4)`.
- Sets the body size to `4 + fmtChunk.byteLength + dataHeader.byteLength + pcm.byteLength + dataPad.byteLeng…`.
- Calls `Buffer.alloc(12)`.
- Calls `riffHeader.write("RIFF", 0, "ascii")`.
- Calls `riffHeader.writeUInt32LE(bodySize, 4)`.
- Calls `riffHeader.write("WAVE", 8, "ascii")`.
- Delegates to `Buffer.concat([riffHeader, fmtChunk, dataHeader, pcm, dataPad, infoChunk])`.

*Source: [fixtures.ts:484–528](../../../../../packages/vibestack/src/emulate/fixtures.ts#L484-L528)*

### `createWavFixture(options?)`

Generate a valid RIFF/WAVE PCM16 audio buffer with optional RIFF `INFO/ICMT` transcript tag.

*Takes optional `options` (`WavFixtureOptions`); returns `Buffer`.*

Sets the channels to `options?.channels` (falling back to 1), throws an error (`channels must be 1 or 2, got ${channels}`) if the channels is not an integer or the channels is below 1 or the channels exceeds 2, and delegates to `buildWavFromMonoPcm(pcm16Tone(options), options)`.

*Source: [fixtures.ts:531–537](../../../../../packages/vibestack/src/emulate/fixtures.ts#L531-L537)*

### `extractWavTranscriptTag(wav)`

Extract an embedded RIFF `LIST`/`INFO`/`ICMT` transcript tag from a WAV buffer, if present.

*Takes `wav` (`Uint8Array`); returns optional text.*

```mermaid
flowchart TD
    s1(["extractWavTranscriptTag"])
    s2["Set buf"]
    s1 --> s2
    s3{"the buf's byte length is below 12?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5{"buf.toString(ascii, 0, 4) is not RIFF or bu…?"}
    s3 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["Set offset"]
    s5 --> s7
    s8["For offset + 8 = buf.byteLength"]
    s7 --> s8
    s9(["Return undefined"])
    s8 --> s9
```

- Sets the buf to the wav when the wav is a buffer, otherwise `Buffer.from(wav.buffer, wav.byteOffset, wav.byteLength)`.
- Returns nothing (`undefined`) if the buf's byte length is below 12.
- Returns nothing (`undefined`) if `buf.toString("ascii", 0, 4)` is not "RIFF" or `buf.toString("ascii", 8, 12)` is not "WAVE".
- Sets the offset to 12.
- While `offset + 8` is at most the buf's byte length:
  - Calls `buf.toString("ascii", offset, offset + 4)`.
  - Calls `buf.readUInt32LE(offset + 4)`.
  - Sets the data start to `offset + 8`.
  - Takes the smaller of `buf.byteLength` and `dataStart + size`.
  - When the ID is "LIST" and the data end minus the data start is at least 4 and `buf.toString("ascii", dataStart, dataStart + 4)` is "INFO":
    - Sets the inner to `dataStart + 4`.
    - While `inner + 8` is at most the data end:
      - Calls `buf.toString("ascii", inner, inner + 4)`.
      - Calls `buf.readUInt32LE(inner + 4)`.
      - Sets the sub start to `inner + 8`.
      - Takes the smaller of `dataEnd` and `subStart + subSize`.
      - If the sub ID is "ICMT", delegates to `buf.toString("utf8", subStart, subEnd).replace(/\0+$/, "")`.
      - Updates the inner to `subStart + subSize + (subSize % 2)`.
  - Updates the offset to `dataStart + size + (size % 2)`.
- Returns nothing (`undefined`).

*Source: [fixtures.ts:540–567](../../../../../packages/vibestack/src/emulate/fixtures.ts#L540-L567)*

### `sha256Hex(bytes)`

*Takes `bytes` (`Uint8Array`); returns text.*

Delegates to `createHash("sha256").update(bytes).digest("hex")`.

*Source: [fixtures.ts:587–589](../../../../../packages/vibestack/src/emulate/fixtures.ts#L587-L589)*

### `deterministicFrequency(transcript)`

*Takes `transcript` (text); returns number.*

Calls `createHash("sha256").update(transcript, "utf8").digest()`, then returns `260 + (hash.readUInt16BE(0) % 601)`.

*Source: [fixtures.ts:591–595](../../../../../packages/vibestack/src/emulate/fixtures.ts#L591-L595)*

### `createVoiceTranscriptMap(initialTranscripts?)`

Create a deterministic STT/TTS voice transcript map backed by WAV/PCM16 hashes and RIFF `ICMT` tags.

*Takes optional `initialTranscripts` (list of text); returns `VoiceTranscriptMap`.*

- Sets the by transcript to `new Map<string, VoiceTranscriptEntry>()`.
- Sets the by hash to `new Map<string, string>()`.
- Helper **`register(transcript, options)`:**
  - Sets the tone opts to an object containing `durationMs` and `sampleRate`.
  - Calls `pcm16Tone(toneOpts)` (Generate mono signed 16-bit little-endian PCM audio bytes for a deterministic sine tone.).
  - Calls `buildWavFromMonoPcm(pcm, toneOpts)`.
  - Calls `sha256Hex(wav)`.
  - Calls `sha256Hex(pcm)`.
  - Sets the entry to `transcript`, `wav`, `pcm`, `wavHash`, and `pcmHash`.
  - Saves the transcript in the by transcript.
  - Saves the wav hash in the by hash.
  - Saves the pcm hash in the by hash.
  - Returns the entry.
- When the initial transcripts exists:
  - Walks through each transcript in the initial transcripts:
    - Calls `register(transcript)`.
- **`synthesize(transcript, options)`:**
  - Looks up the transcript in the by transcript.
  - If the existing exists and the options is missing, delegates to `Buffer.from(existing.wav)`.
  - Delegates to `Buffer.from(register(transcript, options).wav)`.
- **`transcribe(audio)`:**
  - Calls `byHash.get(sha256Hex(audio))`.
  - Returns the hit if the hit is present.
  - Delegates to `extractWavTranscriptTag(audio)` (Extract an embedded RIFF `LIST`/`INFO`/`ICMT` transcript tag from a WAV buffer, if present.).
- **`entries()`** — Transforms each item of `[...byTranscript.values()]`.
- **`clear()`** — Calls `byTranscript.clear()`, then calls `byHash.clear()`.

*Source: [fixtures.ts:598–650](../../../../../packages/vibestack/src/emulate/fixtures.ts#L598-L650)*
