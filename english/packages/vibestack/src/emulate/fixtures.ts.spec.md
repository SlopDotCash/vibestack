# Module Specification: `fixtures.ts`

- **Source:** `packages/vibestack/src/emulate/fixtures.ts` (TypeScript, rev `e5aa5d8a9f9d`)
- **Coverage:** 36 explained · 0 partial · 0 opaque (36 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `CannedMatchContext` | readonly `callCount: number`, readonly `turn: number`, readonly `ruleCallCount: number` — *Intent: Context passed into canned matcher predicates and response factories.* | `fixtures.ts:L10-L17` |
| export interface | `CannedSseChunk` | readonly `event?: string`, readonly `id?: string`, readonly `data: unknown` — *Intent: Single SSE chunk emitted by {@link formatCannedSseStream}.* | `fixtures.ts:L20-L24` |
| export interface | `CannedRule` | readonly `id?: string`, readonly `match?: (req: TReq, ctx: CannedMatchContext) => boolean`, readonly `textContains?: string \| readonly string[]`, readonly `caseSensitive?: boolean`, readonly `model?: string \| RegExp`, readonly `tool?: string`, readonly `path?: string \| RegExp`, readonly `turn?: number \| ((turn: number) => boolean)`, readonly `callCount?: number \| ((callCount: number) => boolean)`, readonly `respond?: TRes \| ((req: TReq, ctx: CannedMatchContext) => TRes)`, readonly `sequence?: readonly (TRes \| ((req: TReq, ctx: CannedMatchContext) => TRes))[]` — *Intent: Rule definition for {@link createCannedMatcher}.* | `fixtures.ts:L27-L48` |
| export interface | `CannedMatcherOptions` | readonly `rules: readonly CannedRule<TReq, TRes>[]`, readonly `strict?: boolean`, readonly `fallback?: (req: TReq, ctx: CannedMatchContext) => TRes`, readonly `name?: string` — *Intent: Options for {@link createCannedMatcher}.* | `fixtures.ts:L51-L59` |
| export interface | `CannedMatchRecord` | readonly `callCount: number`, readonly `turn: number`, readonly `ruleId: string`, readonly `req: TReq` — *Intent: Recorded hit produced by {@link CannedMatcher.match}.* | `fixtures.ts:L62-L67` |
| export interface | `CannedMatcher` | `match: TRes`, `reset: void`, readonly `callCount: number`, readonly `calls: readonly CannedMatchRecord<TReq>[]` — *Intent: Stateful deterministic request-to-response rule matcher.* | `fixtures.ts:L70-L75` |
| export class | `UnmatchedCannedRequestError` | extends Error — *Intent: Error thrown by {@link createCannedMatcher} when `strict: true` and no rule matches.* | `fixtures.ts:L78-L91` |
| export interface | `PngFixtureOptions` | readonly `width?: number`, readonly `height?: number`, readonly `rgba?: readonly [number, number, number, number]`, readonly `grid?: boolean` — *Intent: Options for {@link createPngFixture}.* | `fixtures.ts:L367-L374` |
| export interface | `Pcm16ToneOptions` | readonly `durationMs?: number`, readonly `sampleRate?: number`, readonly `frequencyHz?: number`, readonly `amplitude?: number` — *Intent: Options for {@link pcm16Tone}.* | `fixtures.ts:L431-L436` |
| export interface | `WavFixtureOptions` | readonly `channels?: number`, readonly `transcriptTag?: string` — *Intent: Options for {@link createWavFixture}.* | `fixtures.ts:L463-L467` |
| export interface | `VoiceTranscriptEntry` | readonly `transcript: string`, readonly `wav: Buffer`, readonly `pcm: Buffer`, readonly `wavHash: string`, readonly `pcmHash: string` — *Intent: Entry returned by {@link VoiceTranscriptMap.register}.* | `fixtures.ts:L570-L576` |
| export interface | `VoiceTranscriptMap` | `register: VoiceTranscriptEntry`, `synthesize: Buffer`, `transcribe: string \| undefined`, `entries: readonly { readonly transcript: string; readonly wavHash: string; reado…`, `clear: void` — *Intent: Deterministic bidirectional STT/TTS lookup table without heavy ML models.* | `fixtures.ts:L579-L585` |

## Behaviors

### `collectTextParts` (function)

- **Inputs:** `value: unknown`, `out: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `typeof value === "string"`:
   1. **If** `value`:
      1. Calls `out.push(value)`.
   2. Returns `void`.
2. **If** `Array.isArray(value)`:
   1. **Loops (for-of)** over `const item of value`:
      1. Calls `collectTextParts(item, out)`.
   2. Returns `void`.
3. Stores as `obj`: Calls `asRecord(value)`.
4. **If** `!obj`:
   1. Returns `void`.
5. **Loops (for-of)** over `const field of ["text", "content", "prompt", "input", "query", "…`:
   1. **If** `field in obj`:
      1. Calls `collectTextParts(obj[field], out)`.
6. **If** `Array.isArray(obj.messages)`:
   1. **Loops (for-of)** over `const msg of obj.messages`:
      1. Calls `collectTextParts(msg, out)`.
7. **If** `obj.body !== undefined`:
   1. Calls `collectTextParts(obj.body, out)`.

<details>
<summary>Details & Provenance (`fixtures.ts:L93-L111`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:93-111` (offsets `4091..4719`, hash `83c550b1e05b`)

</details>

### `extractRequestText` (function)

- **Inputs:** `req: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `parts` to `[]`.
2. Calls `collectTextParts(req, parts)`.
3. Returns result of: Calls `parts.join("\n")`.

<details>
<summary>Details & Provenance (`fixtures.ts:L113-L117`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:113-117` (offsets `4721..4863`, hash `838cd3931991`)

</details>

### `extractModel` (function)

- **Inputs:** `req: unknown`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `obj`: Calls `asRecord(req)`.
2. **If** `!obj`:
   1. Returns `undefined`.
3. **If** `typeof obj.model === "string"`:
   1. Returns `obj.model`.
4. Stores as `body`: Calls `asRecord(obj.body)`.
5. Returns `typeof body?.model === "string" ? body.model : undefined`.

<details>
<summary>Details & Provenance (`fixtures.ts:L119-L125`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:119-125` (offsets `4865..5140`, hash `2b31d2345b83`)

</details>

### `extractPath` (function)

- **Inputs:** `req: unknown`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `obj`: Calls `asRecord(req)`.
2. **If** `!obj`:
   1. Returns `undefined`.
3. **If** `typeof obj.pathname === "string"`:
   1. Returns `obj.pathname`.
4. **If** `typeof obj.path === "string"`:
   1. Returns `obj.path`.
5. **If** `typeof obj.url === "string"`:
   1. Returns `obj.url`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`fixtures.ts:L127-L134`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:127-134` (offsets `5142..5444`, hash `d1168389bded`)

</details>

### `extractTools` (function)

- **Inputs:** `req: unknown`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Sets `names` to `new Set<string>()`.
2. Sets `inspect` to `(obj: Record<string, unknown> | undefined): void => { if (!obj) return; if (typeof …`.
3. Stores as `top`: Calls `asRecord(req)`.
4. Calls `inspect(top)`.
5. Calls `inspect(asRecord(top?.body))`.
6. Returns `[...names]`.

<details>
<summary>Details & Provenance (`fixtures.ts:L136-L171`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:136-171` (offsets `5446..6676`, hash `4f3810cc7497`)

</details>

### `extractTurn` (function)

- **Inputs:** `req: unknown`, `callCount: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `obj`: Calls `asRecord(req)`.
2. **If** `typeof obj?.turn === "number" && Number.isFinite(obj.turn)`:
   1. Returns `obj.turn`.
3. Returns `callCount`.

<details>
<summary>Details & Provenance (`fixtures.ts:L173-L177`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:173-177` (offsets `6678..6875`, hash `9766a6c5ff93`)

</details>

### `describeRule` (function)

- **Inputs:** `rule: CannedRule<TReq, TRes>`, `index: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `rule.id`:
   1. Returns `rule.id`.
2. Sets `parts` to `[]`.
3. **If** `rule.path !== undefined`:
   1. Calls `parts.push(`path=${String(rule.path)}`)`.
4. **If** `rule.model !== undefined`:
   1. Calls `parts.push(`model=${String(rule.model)}`)`.
5. **If** `rule.tool !== undefined`:
   1. Calls `parts.push(`tool=${rule.tool}`)`.
6. **If** `rule.textContains !== undefined`:
   1. Sets `needles` to `Array.isArray(rule.textContains) ? rule.textContains : [rule.textContains]`.
   2. Calls `parts.push(`textContains=${JSON.stringify(needles)}`)`.
7. **If** `rule.turn !== undefined`:
   1. Calls `parts.push(`turn=${typeof rule.turn === "function" ? "<fn>" : String(rule.turn)}`)`.
8. **If** `rule.callCount !== undefined`:
   1. Calls `parts.push(`callCount=${typeof rule.callCount === "function" ? "<fn>" : String(rule.cal…`.
9. **If** `rule.match`:
   1. Calls `parts.push("match=<fn>")`.
10. Returns `parts.length > 0 ? `rule[${index}](${parts.join(", ")})` : `rule[${index}]``.

<details>
<summary>Details & Provenance (`fixtures.ts:L179-L195`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:179-195` (offsets `6877..7829`, hash `a9abf057059e`)

</details>

### `summarizeRequest` (function)

- **Inputs:** `req: unknown`, `callCount: number`, `turn: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `parts` to `[`callCount=${callCount}`, `turn=${turn}`]`.
2. Stores as `reqPath`: Calls `extractPath(req)`.
3. **If** `reqPath`:
   1. Calls `parts.push(`path=${JSON.stringify(reqPath)}`)`.
4. Stores as `model`: Calls `extractModel(req)`.
5. **If** `model`:
   1. Calls `parts.push(`model=${JSON.stringify(model)}`)`.
6. Stores as `tools`: Calls `extractTools(req)`.
7. **If** `tools.length > 0`:
   1. Calls `parts.push(`tools=${JSON.stringify(tools)}`)`.
8. Stores as `text`: Calls `extractRequestText(req).trim()`.
9. **If** `text`:
   1. Sets `preview` to `text.length > 120 ? `${text.slice(0, 120)}...` : text`.
   2. Calls `parts.push(`text=${JSON.stringify(preview)}`)`.
10. Returns result of: Calls `parts.join(", ")`.

<details>
<summary>Details & Provenance (`fixtures.ts:L197-L211`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:197-211` (offsets `7831..8500`, hash `6a89ea7a865b`)

</details>

### `matchesStringOrRegExp` (function)

- **Inputs:** `pattern: string | RegExp`, `value: string | undefined`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `value === undefined`:
   1. Returns `false`.
2. **If** `typeof pattern === "string"`:
   1. Returns `value === pattern`.
3. Mutates state: pattern.lastIndex = 0.
4. Returns result of: Calls `pattern.test(value)`.

<details>
<summary>Details & Provenance (`fixtures.ts:L213-L218`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:213-218` (offsets `8502..8755`, hash `dd61d885d520`)

</details>

### `createCannedMatcher` (exported function)

- **Author intent (jsdoc):** Create a deterministic rule-table matcher for LLM/tool/API QA fixtures.
- **Inputs:** `options: CannedMatcherOptions<TReq, TRes>`
- **Contract (declared/inferred):** Returns `CannedMatcher<TReq, TRes>`

**Execution sequence:**
1. Sets `strict` to `options.strict ?? true`.
2. Sets `matcherName` to `options.name ?? "canned"`.
3. Sets `totalCalls` to `0`.
4. Sets `ruleHits` to `new Map<number, number>()`.
5. Sets `callHistory` to `[]`.
6. Sets `evalResponder` to `( responder: TRes | ((req: TReq, ctx: CannedMatchContext) => TRes), req: TReq, ctx:…`.
7. **Implements service methods:**
   **Method** `reset()`:
      1. Mutates state: totalCalls = 0.
      2. Calls `ruleHits.clear()`.
      3. Mutates state: callHistory.length = 0.
   **Method** `match(req)`:
      1. Sets `nextCall` to `totalCalls + 1`.
      2. Stores as `turn`: Calls `extractTurn(req, nextCall)`.
      3. Stores as `reqText`: Calls `extractRequestText(req)`.
      4. Stores as `reqModel`: Calls `extractModel(req)`.
      5. Stores as `reqPath`: Calls `extractPath(req)`.
      6. Stores as `reqTools`: Calls `extractTools(req)`.
      7. **Loops (for)** over `let i = 0; i < options.rules.length; i += 1`:
         1. Sets `rule` to `options.rules[i]`.
         2. Sets `priorHits` to `ruleHits.get(i) ?? 0`.
         3. Sets `ctx` to `{ callCount: nextCall, turn, ruleCallCount: priorHits + 1, }`.
         4. **If** `rule.path !== undefined && !matchesStringOrRegExp(rule.path, reqPath)`:
            1. **[Opaque expression]** `continue;` (`fixtures.ts:L265`).
         5. **If** `rule.model !== undefined && !matchesStringOrRegExp(rule.model, reqModel)`:
            1. **[Opaque expression]** `continue;` (`fixtures.ts:L266`).
         6. **If** `rule.tool !== undefined && !reqTools.includes(rule.tool)`:
            1. **[Opaque expression]** `continue;` (`fixtures.ts:L267`).
         7. **If** `rule.turn !== undefined`:
            1. Sets `ok` to `typeof rule.turn === "function" ? rule.turn(turn) : rule.turn === turn`.
            2. **If** `!ok`:
               1. **[Opaque expression]** `continue;` (`fixtures.ts:L270`).
         8. **If** `rule.callCount !== undefined`:
            1. Sets `ok` to `typeof rule.callCount === "function" ? rule.callCount(nextCall) : rule.callCount ==…`.
            2. **If** `!ok`:
               1. **[Opaque expression]** `continue;` (`fixtures.ts:L274`).
         9. **If** `rule.textContains !== undefined`:
            1. Sets `needles` to `Array.isArray(rule.textContains) ? rule.textContains : [rule.textContains]`.
            2. Sets `haystack` to `rule.caseSensitive ? reqText : reqText.toLowerCase()`.
            3. Stores as `allFound`: Calls `needles.every((needle) => haystack.includes(rule.caseSensitive ? needle : needle.toLowe…`.
            4. **If** `!allFound`:
               1. **[Opaque expression]** `continue;` (`fixtures.ts:L282`).
         10. **If** `rule.match && !rule.match(req, ctx)`:
            1. **[Opaque expression]** `continue;` (`fixtures.ts:L284`).
         11. Mutates state: totalCalls = nextCall.
         12. Mutates state: Stores `i` → `priorHits + 1` in `ruleHits`.
         13. Stores as `ruleId`: Calls `describeRule(rule, i)`.
         14. Calls `callHistory.push({ callCount: nextCall, turn, ruleId, req })`.
         15. **If** `rule.respond !== undefined`:
            1. Returns result of: Calls `evalResponder(rule.respond, req, ctx)`.
         16. **If** `rule.sequence && rule.sequence.length > 0`:
            1. Stores as `idx`: Calls `Math.min(priorHits, rule.sequence.length - 1)`.
            2. Returns result of: Calls `evalResponder(rule.sequence[idx]!, req, ctx)`.
         17. **Throws** `new Error(`Canned rule "${ruleId}" matched but defines neither "respond" nor no…`.
      8. **If** `strict`:
         1. Stores as `available`: Calls `options.rules.map((rule, idx) => describeRule(rule, idx))`.
         2. **Throws** `new UnmatchedCannedRequestError(matcherName, summarizeRequest(req, nextCall, tu…`.
      9. Mutates state: totalCalls = nextCall.
      10. Sets `ctx` to `{ callCount: nextCall, turn, ruleCallCount: 1 }`.
      11. Calls `callHistory.push({ callCount: nextCall, turn, ruleId: "<fallback>", req })`.
      12. **If** `options.fallback`:
         1. Returns result of: Calls `options.fallback(req, ctx)`.
      13. Returns `undefined`.

<details>
<summary>Details & Provenance (`fixtures.ts:L221-L313`, status: explained)</summary>

- Raw return type: `CannedMatcher<TReq, TRes>`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:221-313` (offsets `8836..12561`, hash `cafe1e7fcd4e`)

</details>

### `formatCannedSseStream` (exported function)

- **Author intent (jsdoc):** Serialize an ordered sequence of SSE chunks into an `text/event-stream` wire payload (optionally terminated with `[DONE]`).
- **Inputs:** `chunks: readonly CannedSseChunk[]`, `options?: { readonly doneSentinel?: boolean }`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `out` to `""`.
2. **Loops (for-of)** over `const chunk of chunks`:
   1. Mutates state: out += formatSseFrame(chunk).
3. **If** `options?.doneSentinel`:
   1. Mutates state: out += formatSseFrame({ data: "[DONE]" }).
4. Returns `out`.

<details>
<summary>Details & Provenance (`fixtures.ts:L316-L325`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:316-325` (offsets `12694..13007`, hash `6f8ccbb85805`)

</details>

### `PNG_SIGNATURE` (value)

- **Author intent (comment):** --------------------------------------------------------------------------- 2. Deterministic valid PNG generator (zero external deps, node:zlib + CRC32) ---------------------------------------------------------------------------
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `PNG_SIGNATURE`: Calls `Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])`.

<details>
<summary>Details & Provenance (`fixtures.ts:L331`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:331-331` (offsets `13248..13332`, hash `158c45728f54`)

</details>

### `CRC32_TABLE` (value)

- **Contract (declared/inferred):** Returns `Uint32Array<ArrayBuffer>`

**Execution sequence:**
1. Stores as `CRC32_TABLE`: Calls `(() => { const table = new Uint32Array(256); for (let n = 0; n < 256; n += 1) { let c =…`.

<details>
<summary>Details & Provenance (`fixtures.ts:L333-L343`, status: explained)</summary>

- Raw return type: `Uint32Array<ArrayBuffer>`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:333-343` (offsets `13334..13605`, hash `27fe9e8d4524`)

</details>

### `crc32` (exported function)

- **Author intent (jsdoc):** Compute standard IEEE 802.3 CRC-32 checksum over one or more buffers.
- **Inputs:** `buffers: readonly Uint8Array[]`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `crc` to `0xffffffff`.
2. **Loops (for-of)** over `const buf of buffers`:
   1. **Loops (for)** over `let i = 0; i < buf.length; i += 1`:
      1. Mutates state: crc = CRC32_TABLE[(crc ^ buf[i]!) & 0xff]! ^ (crc >>> 8).
3. Returns `(crc ^ 0xffffffff) >>> 0`.

<details>
<summary>Details & Provenance (`fixtures.ts:L346-L354`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:346-354` (offsets `13684..13959`, hash `4474df4353da`)

</details>

### `makePngChunk` (function)

- **Inputs:** `type: string`, `data: Uint8Array`
- **Contract (declared/inferred):** Returns `Buffer`

**Execution sequence:**
1. Stores as `typeBuf`: Calls `Buffer.from(type, "ascii")`.
2. **If** `typeBuf.byteLength !== 4`:
   1. **Throws** `new Error(`PNG chunk type must be 4 ASCII bytes, got "${type}"`)`.
3. Stores as `lenBuf`: Calls `Buffer.alloc(4)`.
4. Calls `lenBuf.writeUInt32BE(data.byteLength, 0)`.
5. Stores as `crcBuf`: Calls `Buffer.alloc(4)`.
6. Calls `crcBuf.writeUInt32BE(crc32([typeBuf, data]), 0)`.
7. Returns result of: Calls `Buffer.concat([lenBuf, typeBuf, data, crcBuf])`.

<details>
<summary>Details & Provenance (`fixtures.ts:L356-L364`, status: explained)</summary>

- Raw return type: `Buffer`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:356-364` (offsets `13961..14396`, hash `527f18fcd609`)

</details>

### `createPngFixture` (exported function)

- **Author intent (jsdoc):** Generate a 100% spec-compliant valid PNG image buffer using `node:zlib` `deflateSync` + CRC-32.
- **Inputs:** `options?: PngFixtureOptions`
- **Contract (declared/inferred):** Returns `Buffer`

**Execution sequence:**
1. Sets `width` to `options?.width ?? 16`.
2. Sets `height` to `options?.height ?? 16`.
3. **If** `!Number.isInteger(width) || width < 1 || width > 4096`:
   1. **Throws** `new Error(`PNG width must be an integer between 1 and 4096, got ${width}`)`.
4. **If** `!Number.isInteger(height) || height < 1 || height > 4096`:
   1. **Throws** `new Error(`PNG height must be an integer between 1 and 4096, got ${height}`)`.
5. Sets `rgba` to `options?.rgba ?? [64, 128, 224, 255]`.
6. Stores as `r`: Calls `Math.max(0, Math.min(255, Math.round(rgba[0])))`.
7. Stores as `g`: Calls `Math.max(0, Math.min(255, Math.round(rgba[1])))`.
8. Stores as `b`: Calls `Math.max(0, Math.min(255, Math.round(rgba[2])))`.
9. Stores as `a`: Calls `Math.max(0, Math.min(255, Math.round(rgba[3])))`.
10. Sets `grid` to `options?.grid ?? false`.
11. Stores as `ihdr`: Calls `Buffer.alloc(13)`.
12. Calls `ihdr.writeUInt32BE(width, 0)`.
13. Calls `ihdr.writeUInt32BE(height, 4)`.
14. Mutates state: ihdr[8] = 8.
15. Mutates state: ihdr[9] = 6.
16. Mutates state: ihdr[10] = 0.
17. Mutates state: ihdr[11] = 0.
18. Mutates state: ihdr[12] = 0.
19. Sets `stride` to `1 + width * 4`.
20. Stores as `raw`: Calls `Buffer.alloc(stride * height)`.
21. **Loops (for)** over `let y = 0; y < height; y += 1`:
   1. Sets `rowStart` to `y * stride`.
   2. Mutates state: raw[rowStart] = 0.
   3. **Loops (for)** over `let x = 0; x < width; x += 1`:
      1. Sets `px` to `rowStart + 1 + x * 4`.
      2. Sets `onGrid` to `grid && (x === 0 || y === 0 || x % 16 === 0 || y % 16 === 0)`.
      3. Mutates state: raw[px] = onGrid ? Math.max(0, r - 28) : r.
      4. Mutates state: raw[px + 1] = onGrid ? Math.max(0, g - 28) : g.
      5. Mutates state: raw[px + 2] = onGrid ? Math.max(0, b - 28) : b.
      6. Mutates state: raw[px + 3] = a.
22. Stores as `compressed`: Calls `deflateSync(raw)`.
23. Returns result of: Calls `Buffer.concat([ PNG_SIGNATURE, makePngChunk("IHDR", ihdr), makePngChunk("IDAT", compres…`.

<details>
<summary>Details & Provenance (`fixtures.ts:L377-L424`, status: explained)</summary>

- Raw return type: `Buffer`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:377-424` (offsets `14906..16756`, hash `33e25c0b4315`)

</details>

### `pcm16Tone` (exported function)

- **Author intent (jsdoc):** Generate mono signed 16-bit little-endian PCM audio bytes for a deterministic sine tone.
- **Inputs:** `options?: Pcm16ToneOptions`
- **Contract (declared/inferred):** Returns `Buffer`

**Execution sequence:**
1. Sets `durationMs` to `options?.durationMs ?? 250`.
2. Sets `sampleRate` to `options?.sampleRate ?? 16_000`.
3. Sets `frequencyHz` to `options?.frequencyHz ?? 440`.
4. Stores as `amplitude`: Calls `Math.max(0, Math.min(1, options?.amplitude ?? 0.25))`.
5. **If** `!Number.isFinite(durationMs) || durationMs <= 0`:
   1. **Throws** `new Error(`durationMs must be a positive number, got ${durationMs}`)`.
6. **If** `!Number.isInteger(sampleRate) || sampleRate < 1_000 || sampleRate > 192_000`:
   1. **Throws** `new Error(`sampleRate must be an integer between 1000 and 192000, got ${sampleR…`.
7. Stores as `totalSamples`: Calls `Math.max(1, Math.round((sampleRate * durationMs) / 1000))`.
8. Stores as `pcm`: Calls `Buffer.alloc(totalSamples * 2)`.
9. Sets `scale` to `amplitude * 32_767`.
10. **Loops (for)** over `let i = 0; i < totalSamples; i += 1`:
   1. Sets `sample` to `frequencyHz <= 0 ? 0 : Math.round(Math.sin((2 * Math.PI * frequencyHz * i) / sample…`.
   2. Calls `pcm.writeInt16LE(Math.max(-32_768, Math.min(32_767, sample)), i * 2)`.
11. Returns `pcm`.

<details>
<summary>Details & Provenance (`fixtures.ts:L439-L460`, status: explained)</summary>

- Raw return type: `Buffer`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:439-460` (offsets `17300..18340`, hash `61ddf319698b`)

</details>

### `buildInfoListChunk` (function)

- **Inputs:** `transcriptTag: string`
- **Contract (declared/inferred):** Returns `Buffer`

**Execution sequence:**
1. Stores as `textBytes`: Calls `Buffer.from(`${transcriptTag}\0`, "utf8")`.
2. Sets `pad` to `textBytes.byteLength % 2 === 1 ? 1 : 0`.
3. Stores as `icmt`: Calls `Buffer.alloc(8 + textBytes.byteLength + pad)`.
4. Calls `icmt.write("ICMT", 0, "ascii")`.
5. Calls `icmt.writeUInt32LE(textBytes.byteLength, 4)`.
6. Calls `textBytes.copy(icmt, 8)`.
7. Stores as `listPayload`: Calls `Buffer.concat([Buffer.from("INFO", "ascii"), icmt])`.
8. Stores as `listHeader`: Calls `Buffer.alloc(8)`.
9. Calls `listHeader.write("LIST", 0, "ascii")`.
10. Calls `listHeader.writeUInt32LE(listPayload.byteLength, 4)`.
11. Returns result of: Calls `Buffer.concat([listHeader, listPayload])`.

<details>
<summary>Details & Provenance (`fixtures.ts:L469-L482`, status: explained)</summary>

- Raw return type: `Buffer`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:469-482` (offsets `18607..19215`, hash `0173842990a9`)

</details>

### `buildWavFromMonoPcm` (function)

- **Inputs:** `monoPcm: Buffer`, `options?: WavFixtureOptions`
- **Contract (declared/inferred):** Returns `Buffer`

**Execution sequence:**
1. Sets `sampleRate` to `options?.sampleRate ?? 16_000`.
2. Sets `channels` to `options?.channels ?? 1`.
3. **If** `!Number.isInteger(channels) || channels < 1 || channels > 2`:
   1. **Throws** `new Error(`channels must be 1 or 2, got ${channels}`)`.
4. Sets `pcm` to `monoPcm`.
5. **If** `channels === 2`:
   1. Sets `sampleCount` to `monoPcm.byteLength / 2`.
   2. Mutates state: pcm = Buffer.alloc(sampleCount * 4).
   3. **Loops (for)** over `let i = 0; i < sampleCount; i += 1`:
      1. Stores as `sample`: Calls `monoPcm.readInt16LE(i * 2)`.
      2. Calls `pcm.writeInt16LE(sample, i * 4)`.
      3. Calls `pcm.writeInt16LE(sample, i * 4 + 2)`.
6. Sets `bitsPerSample` to `16`.
7. Sets `blockAlign` to `channels * (bitsPerSample / 8)`.
8. Sets `byteRate` to `sampleRate * blockAlign`.
9. Sets `dataPad` to `pcm.byteLength % 2 === 1 ? Buffer.alloc(1) : Buffer.alloc(0)`.
10. Sets `infoChunk` to `options?.transcriptTag !== undefined ? buildInfoListChunk(options.transcriptTag) : …`.
11. Stores as `fmtChunk`: Calls `Buffer.alloc(24)`.
12. Calls `fmtChunk.write("fmt ", 0, "ascii")`.
13. Calls `fmtChunk.writeUInt32LE(16, 4)`.
14. Calls `fmtChunk.writeUInt16LE(1, 8)`.
15. Calls `fmtChunk.writeUInt16LE(channels, 10)`.
16. Calls `fmtChunk.writeUInt32LE(sampleRate, 12)`.
17. Calls `fmtChunk.writeUInt32LE(byteRate, 16)`.
18. Calls `fmtChunk.writeUInt16LE(blockAlign, 20)`.
19. Calls `fmtChunk.writeUInt16LE(bitsPerSample, 22)`.
20. Stores as `dataHeader`: Calls `Buffer.alloc(8)`.
21. Calls `dataHeader.write("data", 0, "ascii")`.
22. Calls `dataHeader.writeUInt32LE(pcm.byteLength, 4)`.
23. Sets `bodySize` to `4 + fmtChunk.byteLength + dataHeader.byteLength + pcm.byteLength + dataPad.byteLeng…`.
24. Stores as `riffHeader`: Calls `Buffer.alloc(12)`.
25. Calls `riffHeader.write("RIFF", 0, "ascii")`.
26. Calls `riffHeader.writeUInt32LE(bodySize, 4)`.
27. Calls `riffHeader.write("WAVE", 8, "ascii")`.
28. Returns result of: Calls `Buffer.concat([riffHeader, fmtChunk, dataHeader, pcm, dataPad, infoChunk])`.

<details>
<summary>Details & Provenance (`fixtures.ts:L484-L528`, status: explained)</summary>

- Raw return type: `Buffer`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:484-528` (offsets `19217..21036`, hash `9c28b8f19142`)

</details>

### `createWavFixture` (exported function)

- **Author intent (jsdoc):** Generate a valid RIFF/WAVE PCM16 audio buffer with optional RIFF `INFO/ICMT` transcript tag.
- **Inputs:** `options?: WavFixtureOptions`
- **Contract (declared/inferred):** Returns `Buffer`

**Execution sequence:**
1. Sets `channels` to `options?.channels ?? 1`.
2. **If** `!Number.isInteger(channels) || channels < 1 || channels > 2`:
   1. **Throws** `new Error(`channels must be 1 or 2, got ${channels}`)`.
3. Returns result of: Calls `buildWavFromMonoPcm(pcm16Tone(options), options)`.

<details>
<summary>Details & Provenance (`fixtures.ts:L531-L537`, status: explained)</summary>

- Raw return type: `Buffer`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:531-537` (offsets `21138..21451`, hash `d2a7c48bdaab`)

</details>

### `extractWavTranscriptTag` (exported function)

- **Author intent (jsdoc):** Extract an embedded RIFF `LIST`/`INFO`/`ICMT` transcript tag from a WAV buffer, if present.
- **Inputs:** `wav: Uint8Array`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `buf` to `Buffer.isBuffer(wav) ? wav : Buffer.from(wav.buffer, wav.byteOffset, wav.byteLength)`.
2. **If** `buf.byteLength < 12`:
   1. Returns `undefined`.
3. **If** `buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAV…`:
   1. Returns `undefined`.
4. Sets `offset` to `12`.
5. **Loops (while)** over `offset + 8 <= buf.byteLength`:
   1. Stores as `id`: Calls `buf.toString("ascii", offset, offset + 4)`.
   2. Stores as `size`: Calls `buf.readUInt32LE(offset + 4)`.
   3. Sets `dataStart` to `offset + 8`.
   4. Stores as `dataEnd`: Calls `Math.min(buf.byteLength, dataStart + size)`.
   5. **If** `id === "LIST" && dataEnd - dataStart >= 4 && buf.toString("ascii", dataStart, d…`:
      1. Sets `inner` to `dataStart + 4`.
      2. **Loops (while)** over `inner + 8 <= dataEnd`:
         1. Stores as `subId`: Calls `buf.toString("ascii", inner, inner + 4)`.
         2. Stores as `subSize`: Calls `buf.readUInt32LE(inner + 4)`.
         3. Sets `subStart` to `inner + 8`.
         4. Stores as `subEnd`: Calls `Math.min(dataEnd, subStart + subSize)`.
         5. **If** `subId === "ICMT"`:
            1. Returns result of: Calls `buf.toString("utf8", subStart, subEnd).replace(/\0+$/, "")`.
         6. Mutates state: inner = subStart + subSize + (subSize % 2).
   6. Mutates state: offset = dataStart + size + (size % 2).
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`fixtures.ts:L540-L567`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:540-567` (offsets `21552..22800`, hash `512ff4438200`)

</details>

### `sha256Hex` (function)

- **Inputs:** `bytes: Uint8Array`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `createHash("sha256").update(bytes).digest("hex")`.

<details>
<summary>Details & Provenance (`fixtures.ts:L587-L589`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:587-589` (offsets `23543..23651`, hash `e15d1003744b`)

</details>

### `deterministicFrequency` (function)

- **Inputs:** `transcript: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `hash`: Calls `createHash("sha256").update(transcript, "utf8").digest()`.
2. Returns `260 + (hash.readUInt16BE(0) % 601)`.

<details>
<summary>Details & Provenance (`fixtures.ts:L591-L595`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:591-595` (offsets `23653..23914`, hash `127bcc193c53`)

</details>

### `createVoiceTranscriptMap` (exported function)

- **Author intent (jsdoc):** Create a deterministic STT/TTS voice transcript map backed by WAV/PCM16 hashes and RIFF `ICMT` tags.
- **Inputs:** `initialTranscripts?: readonly string[]`
- **Contract (declared/inferred):** Returns `VoiceTranscriptMap`

**Execution sequence:**
1. Sets `byTranscript` to `new Map<string, VoiceTranscriptEntry>()`.
2. Sets `byHash` to `new Map<string, string>()`.
3. Sets `register` to `(transcript: string, options?: Omit<WavFixtureOptions, "transcriptTag">): VoiceTran…`.
4. **If** `initialTranscripts`:
   1. **Loops (for-of)** over `const transcript of initialTranscripts`:
      1. Calls `register(transcript)`.
5. **Implements service methods:**
   **Method** `synthesize(transcript, options)`:
      1. Stores as `existing`: Calls `byTranscript.get(transcript)`.
      2. **If** `existing && !options`:
         1. Returns result of: Calls `Buffer.from(existing.wav)`.
      3. Returns result of: Calls `Buffer.from(register(transcript, options).wav)`.
   **Method** `transcribe(audio)`:
      1. Stores as `hit`: Calls `byHash.get(sha256Hex(audio))`.
      2. **If** `hit !== undefined`:
         1. Returns `hit`.
      3. Returns result of: Calls `extractWavTranscriptTag(audio)`. *(callee intent: Extract an embedded RIFF `LIST`/`INFO`/`ICMT` transcript tag from a WAV buffer, if present.)*
   **Method** `entries()`:
      1. Returns result of: Calls `[...byTranscript.values()].map(({ transcript, wavHash, pcmHash }) => ({ transcript, wav…`.
   **Method** `clear()`:
      1. Calls `byTranscript.clear()`.
      2. Calls `byHash.clear()`.

<details>
<summary>Details & Provenance (`fixtures.ts:L598-L650`, status: explained)</summary>

- Raw return type: `VoiceTranscriptMap`
- Source span: `packages/vibestack/src/emulate/fixtures.ts:598-650` (offsets `24024..26042`, hash `3c033ad8283e`)

</details>
