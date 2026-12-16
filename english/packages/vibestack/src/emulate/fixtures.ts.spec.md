# fixtures.ts

*Source: [packages/vibestack/src/emulate/fixtures.ts](../../../../../packages/vibestack/src/emulate/fixtures.ts) · TypeScript · rev `e5aa5d8a9f9d`*

## Types & Contracts

- **`CannedMatchContext`** *(interface)* — Context passed into canned matcher predicates and response factories. (readonly `callCount: number`, readonly `turn: number`, readonly `ruleCallCount: number`) · [fixtures.ts:10–17](../../../../../packages/vibestack/src/emulate/fixtures.ts#L10-L17)
- **`CannedSseChunk`** *(interface)* — Single SSE chunk emitted by {@link formatCannedSseStream}. (readonly `event?: string`, readonly `id?: string`, readonly `data: unknown`) · [fixtures.ts:20–24](../../../../../packages/vibestack/src/emulate/fixtures.ts#L20-L24)
- **`CannedRule`** *(interface)* — Rule definition for {@link createCannedMatcher}. (readonly `id?: string`, readonly `match?: (req: TReq, ctx: CannedMatchContext) => boolean`, readonly `textContains?: string | readonly string[]`, readonly `caseSensitive?: boolean`, readonly `model?: string | RegExp`, readonly `tool?: string`, readonly `path?: string | RegExp`, readonly `turn?: number | ((turn: number) => boolean)`, readonly `callCount?: number | ((callCount: number) => boolean)`, readonly `respond?: TRes | ((req: TReq, ctx: CannedMatchContext) => TRes)`, readonly `sequence?: readonly (TRes | ((req: TReq, ctx: CannedMatchContext) => TRes))[]`) · [fixtures.ts:27–48](../../../../../packages/vibestack/src/emulate/fixtures.ts#L27-L48)
- **`CannedMatcherOptions`** *(interface)* — Options for {@link createCannedMatcher}. (readonly `rules: readonly CannedRule<TReq, TRes>[]`, readonly `strict?: boolean`, readonly `fallback?: (req: TReq, ctx: CannedMatchContext) => TRes`, readonly `name?: string`) · [fixtures.ts:51–59](../../../../../packages/vibestack/src/emulate/fixtures.ts#L51-L59)
- **`CannedMatchRecord`** *(interface)* — Recorded hit produced by {@link CannedMatcher.match}. (readonly `callCount: number`, readonly `turn: number`, readonly `ruleId: string`, readonly `req: TReq`) · [fixtures.ts:62–67](../../../../../packages/vibestack/src/emulate/fixtures.ts#L62-L67)
- **`CannedMatcher`** *(interface)* — Stateful deterministic request-to-response rule matcher. (`match: TRes`, `reset: void`, readonly `callCount: number`, readonly `calls: readonly CannedMatchRecord<TReq>[]`) · [fixtures.ts:70–75](../../../../../packages/vibestack/src/emulate/fixtures.ts#L70-L75)
- **`UnmatchedCannedRequestError`** *(class)* — Error thrown by {@link createCannedMatcher} when `strict: true` and no rule matches. (extends Error) · [fixtures.ts:78–91](../../../../../packages/vibestack/src/emulate/fixtures.ts#L78-L91)
- **`PngFixtureOptions`** *(interface)* — Options for {@link createPngFixture}. (readonly `width?: number`, readonly `height?: number`, readonly `rgba?: readonly [number, number, number, number]`, readonly `grid?: boolean`) · [fixtures.ts:367–374](../../../../../packages/vibestack/src/emulate/fixtures.ts#L367-L374)
- **`Pcm16ToneOptions`** *(interface)* — Options for {@link pcm16Tone}. (readonly `durationMs?: number`, readonly `sampleRate?: number`, readonly `frequencyHz?: number`, readonly `amplitude?: number`) · [fixtures.ts:431–436](../../../../../packages/vibestack/src/emulate/fixtures.ts#L431-L436)
- **`WavFixtureOptions`** *(interface)* — Options for {@link createWavFixture}. (readonly `channels?: number`, readonly `transcriptTag?: string`) · [fixtures.ts:463–467](../../../../../packages/vibestack/src/emulate/fixtures.ts#L463-L467)
- **`VoiceTranscriptEntry`** *(interface)* — Entry returned by {@link VoiceTranscriptMap.register}. (readonly `transcript: string`, readonly `wav: Buffer`, readonly `pcm: Buffer`, readonly `wavHash: string`, readonly `pcmHash: string`) · [fixtures.ts:570–576](../../../../../packages/vibestack/src/emulate/fixtures.ts#L570-L576)
- **`VoiceTranscriptMap`** *(interface)* — Deterministic bidirectional STT/TTS lookup table without heavy ML models. (`register: VoiceTranscriptEntry`, `synthesize: Buffer`, `transcribe: string | undefined`, `entries: readonly { readonly transcript: string; readonly wavHash: string; reado…`, `clear: void`) · [fixtures.ts:579–585](../../../../../packages/vibestack/src/emulate/fixtures.ts#L579-L585)

## Behavior

### `collectTextParts(value, out)`

*Takes `out: string[]`.*

- **If** `value` is a string:
  - If `value`, calls `out.push(value)`.
  - Returns.
- **If** `Array.isArray(value)`:
  - **For const item of value:**
    - Calls `collectTextParts(item, out)`.
  - Returns.
- Calls `asRecord(value)` (as `obj`).
- Returns if `obj` is missing or false.
- **For const field of ["text", "content", "prompt", "input", "query", "…:**
  - If `field in obj`, calls `collectTextParts(obj[field], out)`.
- **If** `Array.isArray(obj.messages)`:
  - **For const msg of obj.messages:**
    - Calls `collectTextParts(msg, out)`.
- If `obj.body` is present, calls `collectTextParts(obj.body, out)`.

*Source: [fixtures.ts:93–111](../../../../../packages/vibestack/src/emulate/fixtures.ts#L93-L111)*

### `extractRequestText(req)`

*Returns `string`.*

Computes `parts` as `[]`, calls `collectTextParts(req, parts)`, and returns the result of `parts.join("\n")`.

*Source: [fixtures.ts:113–117](../../../../../packages/vibestack/src/emulate/fixtures.ts#L113-L117)*

### `extractModel(req)`

*Returns `string | undefined`.*

- Calls `asRecord(req)` (as `obj`).
- Returns `undefined` if `obj` is missing or false.
- Returns `obj.model` if `obj.model` is a string.
- Calls `asRecord(obj.body)` (as `body`).
- Returns `typeof body?.model === "string" ? body.model : undefined`.

*Source: [fixtures.ts:119–125](../../../../../packages/vibestack/src/emulate/fixtures.ts#L119-L125)*

### `extractPath(req)`

*Returns `string | undefined`.*

- Calls `asRecord(req)` (as `obj`).
- Returns `undefined` if `obj` is missing or false.
- Returns `obj.pathname` if `obj.pathname` is a string.
- Returns `obj.path` if `obj.path` is a string.
- Returns `obj.url` if `obj.url` is a string.
- Returns `undefined`.

*Source: [fixtures.ts:127–134](../../../../../packages/vibestack/src/emulate/fixtures.ts#L127-L134)*

### `extractTools(req)`

*Returns `readonly string[]`.*

- Computes `names` as `new Set<string>()`.
- Computes `inspect` as `(obj: Record<string, unknown> | undefined): void => { if (!obj) return; if (typeof …`.
- Calls `asRecord(req)` (as `top`).
- Calls `inspect(top)`.
- Calls `inspect(asRecord(top?.body))`.
- Returns `[...names]`.

*Source: [fixtures.ts:136–171](../../../../../packages/vibestack/src/emulate/fixtures.ts#L136-L171)*

### `extractTurn(req, callCount)`

*Takes `callCount: number`; returns `number`.*

Calls `asRecord(req)` (as `obj`), returns `obj.turn` if `typeof obj?.turn` is "number" and `obj.turn` is a finite number, and returns `callCount`.

*Source: [fixtures.ts:173–177](../../../../../packages/vibestack/src/emulate/fixtures.ts#L173-L177)*

### `describeRule(rule, index)`

*Takes `rule: CannedRule<TReq, TRes>`, `index: number`; returns `string`.*

- Returns `rule.id` if `rule.id`.
- Computes `parts` as `[]`.
- If `rule.path` is present, calls `parts.push(`path=${String(rule.path)}`)`.
- If `rule.model` is present, calls `parts.push(`model=${String(rule.model)}`)`.
- If `rule.tool` is present, calls `parts.push(`tool=${rule.tool}`)`.
- **If** `rule.textContains` is present:
  - Computes `needles` as `Array.isArray(rule.textContains) ? rule.textContains : [rule.textContains]`.
  - Calls `parts.push(`textContains=${JSON.stringify(needles)}`)`.
- If `rule.turn` is present, calls `parts.push(`turn=${typeof rule.turn === "function" ? "<fn>" : String(rule.turn)}`)`.
- If `rule.callCount` is present, calls `parts.push(`callCount=${typeof rule.callCount === "function" ? "<fn>" : String(rule.cal…`.
- If `rule.match`, calls `parts.push("match=<fn>")`.
- Returns `parts.length > 0 ? `rule[${index}](${parts.join(", ")})` : `rule[${index}]``.

*Source: [fixtures.ts:179–195](../../../../../packages/vibestack/src/emulate/fixtures.ts#L179-L195)*

### `summarizeRequest(req, callCount, turn)`

*Takes `callCount: number`, `turn: number`; returns `string`.*

- Computes `parts` as `[`callCount=${callCount}`, `turn=${turn}`]`.
- Calls `extractPath(req)` (as `reqPath`).
- If `reqPath`, calls `parts.push(`path=${JSON.stringify(reqPath)}`)`.
- Calls `extractModel(req)` (as `model`).
- If `model`, calls `parts.push(`model=${JSON.stringify(model)}`)`.
- Calls `extractTools(req)` (as `tools`).
- If `tools` is non-empty, calls `parts.push(`tools=${JSON.stringify(tools)}`)`.
- Calls `extractRequestText(req).trim()` (as `text`).
- **If** `text`:
  - Computes `preview` as `text.length > 120 ? `${text.slice(0, 120)}...` : text`.
  - Calls `parts.push(`text=${JSON.stringify(preview)}`)`.
- Returns the result of `parts.join(", ")`.

*Source: [fixtures.ts:197–211](../../../../../packages/vibestack/src/emulate/fixtures.ts#L197-L211)*

### `matchesStringOrRegExp(pattern, value)`

*Takes `pattern: string | RegExp`, `value: string | undefined`; returns `boolean`.*

Returns `false` if `value` is missing, returns `value === pattern` if `pattern` is a string, updates `pattern.lastIndex = 0`, and returns the result of `pattern.test(value)`.

*Source: [fixtures.ts:213–218](../../../../../packages/vibestack/src/emulate/fixtures.ts#L213-L218)*

### `createCannedMatcher(options)`

Create a deterministic rule-table matcher for LLM/tool/API QA fixtures.

*Takes `options: CannedMatcherOptions<TReq, TRes>`; returns `CannedMatcher<TReq, TRes>`.*

- Computes `strict` as `options.strict ?? true`.
- Computes `matcherName` as `options.name ?? "canned"`.
- Computes `totalCalls` as `0`.
- Computes `ruleHits` as `new Map<number, number>()`.
- Computes `callHistory` as `[]`.
- Computes `evalResponder` as `( responder: TRes | ((req: TReq, ctx: CannedMatchContext) => TRes), req: TReq, ctx:…`.
- **`reset()`:**
  - Updates `totalCalls = 0`.
  - Calls `ruleHits.clear()`.
  - Updates `callHistory.length = 0`.
- **`match(req)`:**
  - Computes `nextCall` as `totalCalls + 1`.
  - Calls `extractTurn(req, nextCall)` (as `turn`).
  - Calls `extractRequestText(req)` (as `reqText`).
  - Calls `extractModel(req)` (as `reqModel`).
  - Calls `extractPath(req)` (as `reqPath`).
  - Calls `extractTools(req)` (as `reqTools`).
  - **For let i = 0; i < options.rules.length; i += 1:**
    - Computes `rule` as `options.rules[i]`.
    - Computes `priorHits` as `ruleHits.get(i) ?? 0`.
    - Computes `ctx` as `{ callCount: nextCall, turn, ruleCallCount: priorHits + 1, }`.
    - If `rule.path` is present and `!matchesStringOrRegExp(rule.path, reqPath)`, reads `continue;`.
    - If `rule.model` is present and `!matchesStringOrRegExp(rule.model, reqModel)`, reads `continue;`.
    - If `rule.tool` is present and `!reqTools.includes(rule.tool)`, reads `continue;`.
    - **If** `rule.turn` is present:
      - Computes `ok` as `typeof rule.turn === "function" ? rule.turn(turn) : rule.turn === turn`.
      - If `ok` is missing or false, reads `continue;`.
    - **If** `rule.callCount` is present:
      - Computes `ok` as `typeof rule.callCount === "function" ? rule.callCount(nextCall) : rule.callCount ==…`.
      - If `ok` is missing or false, reads `continue;`.
    - **If** `rule.textContains` is present:
      - Computes `needles` as `Array.isArray(rule.textContains) ? rule.textContains : [rule.textContains]`.
      - Computes `haystack` as `rule.caseSensitive ? reqText : reqText.toLowerCase()`.
      - Calls `needles.every((needle) => haystack.includes(rule.caseSensitive ? needle : needle.toLowe…` (as `allFound`).
      - If `allFound` is missing or false, reads `continue;`.
    - If `rule.match` and `!rule.match(req, ctx)`, reads `continue;`.
    - Updates `totalCalls = nextCall`.
    - Saves `i` in `ruleHits`.
    - Calls `describeRule(rule, i)` (as `ruleId`).
    - Calls `callHistory.push({ callCount: nextCall, turn, ruleId, req })`.
    - If `rule.respond` is present, returns the result of `evalResponder(rule.respond, req, ctx)`.
    - **If** `rule.sequence` and `rule.sequence` is non-empty:
      - Calls `Math.min(priorHits, rule.sequence.length - 1)` (as `idx`).
      - Returns the result of `evalResponder(rule.sequence[idx]!, req, ctx)`.
    - Throws `Error`.
  - **If** `strict`:
    - Calls `options.rules.map((rule, idx) => describeRule(rule, idx))` (as `available`).
    - Throws `UnmatchedCannedRequestError`.
  - Updates `totalCalls = nextCall`.
  - Computes `ctx` as `{ callCount: nextCall, turn, ruleCallCount: 1 }`.
  - Calls `callHistory.push({ callCount: nextCall, turn, ruleId: "<fallback>", req })`.
  - If `options.fallback`, returns the result of `options.fallback(req, ctx)`.
  - Returns `undefined`.

*Source: [fixtures.ts:221–313](../../../../../packages/vibestack/src/emulate/fixtures.ts#L221-L313)*

### `formatCannedSseStream(chunks, options?)`

Serialize an ordered sequence of SSE chunks into an `text/event-stream` wire payload (optionally terminated with `[DONE]`).

*Takes `chunks: readonly CannedSseChunk[]`, `options: { readonly doneSentinel?: boolean }`; returns `string`.*

- Computes `out` as `""`.
- **For const chunk of chunks:**
  - Updates `out += formatSseFrame(chunk)`.
- If `options?.doneSentinel`, updates `out += formatSseFrame({ data: "[DONE]" })`.
- Returns `out`.

*Source: [fixtures.ts:316–325](../../../../../packages/vibestack/src/emulate/fixtures.ts#L316-L325)*

### `PNG_SIGNATURE`

--------------------------------------------------------------------------- 2. Deterministic valid PNG generator (zero external deps, node:zlib + CRC32) ---------------------------------------------------------------------------

Calls `Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])` (as `PNG_SIGNATURE`).

*Source: [fixtures.ts:331](../../../../../packages/vibestack/src/emulate/fixtures.ts#L331)*

### `CRC32_TABLE`

*Returns `Uint32Array<ArrayBuffer>`.*

Calls `(() => { const table = new Uint32Array(256); for (let n = 0; n < 256; n += 1) { let c =…` (as `CRC32_TABLE`).

*Source: [fixtures.ts:333–343](../../../../../packages/vibestack/src/emulate/fixtures.ts#L333-L343)*

### `crc32(buffers)`

Compute standard IEEE 802.3 CRC-32 checksum over one or more buffers.

*Takes `buffers: readonly Uint8Array[]`; returns `number`.*

- Computes `crc` as `0xffffffff`.
- **For const buf of buffers:**
  - **For let i = 0; i < buf.length; i += 1:**
    - Updates `crc = CRC32_TABLE[(crc ^ buf[i]!) & 0xff]! ^ (crc >>> 8)`.
- Returns `(crc ^ 0xffffffff) >>> 0`.

*Source: [fixtures.ts:346–354](../../../../../packages/vibestack/src/emulate/fixtures.ts#L346-L354)*

### `makePngChunk(type, data)`

*Takes `type: string`, `data: Uint8Array`; returns `Buffer`.*

- Calls `Buffer.from(type, "ascii")` (as `typeBuf`).
- Throws `Error` if `typeBuf.byteLength` is not `4`.
- Calls `Buffer.alloc(4)` (as `lenBuf`).
- Calls `lenBuf.writeUInt32BE(data.byteLength, 0)`.
- Calls `Buffer.alloc(4)` (as `crcBuf`).
- Calls `crcBuf.writeUInt32BE(crc32([typeBuf, data]), 0)`.
- Returns the result of `Buffer.concat([lenBuf, typeBuf, data, crcBuf])`.

*Source: [fixtures.ts:356–364](../../../../../packages/vibestack/src/emulate/fixtures.ts#L356-L364)*

### `createPngFixture(options?)`

Generate a 100% spec-compliant valid PNG image buffer using `node:zlib` `deflateSync` + CRC-32.

*Takes `options: PngFixtureOptions`; returns `Buffer`.*

- Computes `width` as `options?.width ?? 16`.
- Computes `height` as `options?.height ?? 16`.
- Throws `Error` if `!Number.isInteger(width)` or `width` is below `1` or `width` exceeds `4096`.
- Throws `Error` if `!Number.isInteger(height)` or `height` is below `1` or `height` exceeds `4096`.
- Computes `rgba` as `options?.rgba ?? [64, 128, 224, 255]`.
- Calls `Math.max(0, Math.min(255, Math.round(rgba[0])))` (as `r`).
- Calls `Math.max(0, Math.min(255, Math.round(rgba[1])))` (as `g`).
- Calls `Math.max(0, Math.min(255, Math.round(rgba[2])))` (as `b`).
- Calls `Math.max(0, Math.min(255, Math.round(rgba[3])))` (as `a`).
- Computes `grid` as `options?.grid ?? false`.
- Calls `Buffer.alloc(13)` (as `ihdr`).
- Calls `ihdr.writeUInt32BE(width, 0)`.
- Calls `ihdr.writeUInt32BE(height, 4)`.
- Updates `ihdr[8] = 8`.
- Updates `ihdr[9] = 6`.
- Updates `ihdr[10] = 0`.
- Updates `ihdr[11] = 0`.
- Updates `ihdr[12] = 0`.
- Computes `stride` as `1 + width * 4`.
- Calls `Buffer.alloc(stride * height)` (as `raw`).
- **For let y = 0; y < height; y += 1:**
  - Computes `rowStart` as `y * stride`.
  - Updates `raw[rowStart] = 0`.
  - **For let x = 0; x < width; x += 1:**
    - Computes `px` as `rowStart + 1 + x * 4`.
    - Computes `onGrid` as `grid && (x === 0 || y === 0 || x % 16 === 0 || y % 16 === 0)`.
    - Updates `raw[px] = onGrid ? Math.max(0, r - 28) : r`.
    - Updates `raw[px + 1] = onGrid ? Math.max(0, g - 28) : g`.
    - Updates `raw[px + 2] = onGrid ? Math.max(0, b - 28) : b`.
    - Updates `raw[px + 3] = a`.
- Calls `deflateSync(raw)` (as `compressed`).
- Returns the result of `Buffer.concat([ PNG_SIGNATURE, makePngChunk("IHDR", ihdr), makePngChunk("IDAT", compres…`.

*Source: [fixtures.ts:377–424](../../../../../packages/vibestack/src/emulate/fixtures.ts#L377-L424)*

### `pcm16Tone(options?)`

Generate mono signed 16-bit little-endian PCM audio bytes for a deterministic sine tone.

*Takes `options: Pcm16ToneOptions`; returns `Buffer`.*

- Computes `durationMs` as `options?.durationMs ?? 250`.
- Computes `sampleRate` as `options?.sampleRate ?? 16_000`.
- Computes `frequencyHz` as `options?.frequencyHz ?? 440`.
- Calls `Math.max(0, Math.min(1, options?.amplitude ?? 0.25))` (as `amplitude`).
- Throws `Error` if `durationMs` is not finite or `durationMs` is at most `0`.
- Throws `Error` if `!Number.isInteger(sampleRate)` or `sampleRate` is below `1_000` or `sampleRate` exceeds `192_000`.
- Calls `Math.max(1, Math.round((sampleRate * durationMs) / 1000))` (as `totalSamples`).
- Calls `Buffer.alloc(totalSamples * 2)` (as `pcm`).
- Computes `scale` as `amplitude * 32_767`.
- **For let i = 0; i < totalSamples; i += 1:**
  - Computes `sample` as `frequencyHz <= 0 ? 0 : Math.round(Math.sin((2 * Math.PI * frequencyHz * i) / sample…`.
  - Calls `pcm.writeInt16LE(Math.max(-32_768, Math.min(32_767, sample)), i * 2)`.
- Returns `pcm`.

*Source: [fixtures.ts:439–460](../../../../../packages/vibestack/src/emulate/fixtures.ts#L439-L460)*

### `buildInfoListChunk(transcriptTag)`

*Takes `transcriptTag: string`; returns `Buffer`.*

- Calls `Buffer.from(`${transcriptTag}\0`, "utf8")` (as `textBytes`).
- Computes `pad` as `textBytes.byteLength % 2 === 1 ? 1 : 0`.
- Calls `Buffer.alloc(8 + textBytes.byteLength + pad)` (as `icmt`).
- Calls `icmt.write("ICMT", 0, "ascii")`.
- Calls `icmt.writeUInt32LE(textBytes.byteLength, 4)`.
- Calls `textBytes.copy(icmt, 8)`.
- Calls `Buffer.concat([Buffer.from("INFO", "ascii"), icmt])` (as `listPayload`).
- Calls `Buffer.alloc(8)` (as `listHeader`).
- Calls `listHeader.write("LIST", 0, "ascii")`.
- Calls `listHeader.writeUInt32LE(listPayload.byteLength, 4)`.
- Returns the result of `Buffer.concat([listHeader, listPayload])`.

*Source: [fixtures.ts:469–482](../../../../../packages/vibestack/src/emulate/fixtures.ts#L469-L482)*

### `buildWavFromMonoPcm(monoPcm, options?)`

*Takes `monoPcm: Buffer`, `options: WavFixtureOptions`; returns `Buffer`.*

- Computes `sampleRate` as `options?.sampleRate ?? 16_000`.
- Computes `channels` as `options?.channels ?? 1`.
- Throws `Error` (``channels must be 1 or 2, got ${channels}``) if `!Number.isInteger(channels)` or `channels` is below `1` or `channels` exceeds `2`.
- Computes `pcm` as `monoPcm`.
- **If** `channels` is `2`:
  - Computes `sampleCount` as `monoPcm.byteLength / 2`.
  - Updates `pcm = Buffer.alloc(sampleCount * 4)`.
  - **For let i = 0; i < sampleCount; i += 1:**
    - Calls `monoPcm.readInt16LE(i * 2)` (as `sample`).
    - Calls `pcm.writeInt16LE(sample, i * 4)`.
    - Calls `pcm.writeInt16LE(sample, i * 4 + 2)`.
- Computes `bitsPerSample` as `16`.
- Computes `blockAlign` as `channels * (bitsPerSample / 8)`.
- Computes `byteRate` as `sampleRate * blockAlign`.
- Computes `dataPad` as `pcm.byteLength % 2 === 1 ? Buffer.alloc(1) : Buffer.alloc(0)`.
- Computes `infoChunk` as `options?.transcriptTag !== undefined ? buildInfoListChunk(options.transcriptTag) : …`.
- Calls `Buffer.alloc(24)` (as `fmtChunk`).
- Calls `fmtChunk.write("fmt ", 0, "ascii")`.
- Calls `fmtChunk.writeUInt32LE(16, 4)`.
- Calls `fmtChunk.writeUInt16LE(1, 8)`.
- Calls `fmtChunk.writeUInt16LE(channels, 10)`.
- Calls `fmtChunk.writeUInt32LE(sampleRate, 12)`.
- Calls `fmtChunk.writeUInt32LE(byteRate, 16)`.
- Calls `fmtChunk.writeUInt16LE(blockAlign, 20)`.
- Calls `fmtChunk.writeUInt16LE(bitsPerSample, 22)`.
- Calls `Buffer.alloc(8)` (as `dataHeader`).
- Calls `dataHeader.write("data", 0, "ascii")`.
- Calls `dataHeader.writeUInt32LE(pcm.byteLength, 4)`.
- Computes `bodySize` as `4 + fmtChunk.byteLength + dataHeader.byteLength + pcm.byteLength + dataPad.byteLeng…`.
- Calls `Buffer.alloc(12)` (as `riffHeader`).
- Calls `riffHeader.write("RIFF", 0, "ascii")`.
- Calls `riffHeader.writeUInt32LE(bodySize, 4)`.
- Calls `riffHeader.write("WAVE", 8, "ascii")`.
- Returns the result of `Buffer.concat([riffHeader, fmtChunk, dataHeader, pcm, dataPad, infoChunk])`.

*Source: [fixtures.ts:484–528](../../../../../packages/vibestack/src/emulate/fixtures.ts#L484-L528)*

### `createWavFixture(options?)`

Generate a valid RIFF/WAVE PCM16 audio buffer with optional RIFF `INFO/ICMT` transcript tag.

*Takes `options: WavFixtureOptions`; returns `Buffer`.*

Computes `channels` as `options?.channels ?? 1`, throws `Error` (``channels must be 1 or 2, got ${channels}``) if `!Number.isInteger(channels)` or `channels` is below `1` or `channels` exceeds `2`, and returns the result of `buildWavFromMonoPcm(pcm16Tone(options), options)`.

*Source: [fixtures.ts:531–537](../../../../../packages/vibestack/src/emulate/fixtures.ts#L531-L537)*

### `extractWavTranscriptTag(wav)`

Extract an embedded RIFF `LIST`/`INFO`/`ICMT` transcript tag from a WAV buffer, if present.

*Takes `wav: Uint8Array`; returns `string | undefined`.*

- Computes `buf` as `Buffer.isBuffer(wav) ? wav : Buffer.from(wav.buffer, wav.byteOffset, wav.byteLength)`.
- Returns `undefined` if `buf.byteLength` is below `12`.
- Returns `undefined` if `buf.toString("ascii", 0, 4)` is not "RIFF" or `buf.toString("ascii", 8, 12)` is not "WAVE".
- Computes `offset` as `12`.
- **For offset + 8 <= buf.byteLength:**
  - Calls `buf.toString("ascii", offset, offset + 4)` (as `id`).
  - Calls `buf.readUInt32LE(offset + 4)` (as `size`).
  - Computes `dataStart` as `offset + 8`.
  - Calls `Math.min(buf.byteLength, dataStart + size)` (as `dataEnd`).
  - **If** `id` is "LIST" and `dataEnd - dataStart` is at least `4` and `buf.toString("ascii", dataStart, dataStart + 4)` is "INFO":
    - Computes `inner` as `dataStart + 4`.
    - **For inner + 8 <= dataEnd:**
      - Calls `buf.toString("ascii", inner, inner + 4)` (as `subId`).
      - Calls `buf.readUInt32LE(inner + 4)` (as `subSize`).
      - Computes `subStart` as `inner + 8`.
      - Calls `Math.min(dataEnd, subStart + subSize)` (as `subEnd`).
      - If `subId` is "ICMT", returns the result of `buf.toString("utf8", subStart, subEnd).replace(/\0+$/, "")`.
      - Updates `inner = subStart + subSize + (subSize % 2)`.
  - Updates `offset = dataStart + size + (size % 2)`.
- Returns `undefined`.

*Source: [fixtures.ts:540–567](../../../../../packages/vibestack/src/emulate/fixtures.ts#L540-L567)*

### `sha256Hex(bytes)`

*Takes `bytes: Uint8Array`; returns `string`.*

Returns the result of `createHash("sha256").update(bytes).digest("hex")`.

*Source: [fixtures.ts:587–589](../../../../../packages/vibestack/src/emulate/fixtures.ts#L587-L589)*

### `deterministicFrequency(transcript)`

*Takes `transcript: string`; returns `number`.*

Calls `createHash("sha256").update(transcript, "utf8").digest()` (as `hash`), then returns `260 + (hash.readUInt16BE(0) % 601)`.

*Source: [fixtures.ts:591–595](../../../../../packages/vibestack/src/emulate/fixtures.ts#L591-L595)*

### `createVoiceTranscriptMap(initialTranscripts?)`

Create a deterministic STT/TTS voice transcript map backed by WAV/PCM16 hashes and RIFF `ICMT` tags.

*Takes `initialTranscripts: readonly string[]`; returns `VoiceTranscriptMap`.*

- Computes `byTranscript` as `new Map<string, VoiceTranscriptEntry>()`.
- Computes `byHash` as `new Map<string, string>()`.
- Computes `register` as `(transcript: string, options?: Omit<WavFixtureOptions, "transcriptTag">): VoiceTran…`.
- **If** `initialTranscripts`:
  - **For const transcript of initialTranscripts:**
    - Calls `register(transcript)`.
- **`synthesize(transcript, options)`:**
  - Calls `byTranscript.get(transcript)` (as `existing`).
  - If `existing` and `options` is missing or false, returns the result of `Buffer.from(existing.wav)`.
  - Returns the result of `Buffer.from(register(transcript, options).wav)`.
- **`transcribe(audio)`:**
  - Calls `byHash.get(sha256Hex(audio))` (as `hit`).
  - Returns `hit` if `hit` is present.
  - Returns the result of `extractWavTranscriptTag(audio)` — Extract an embedded RIFF `LIST`/`INFO`/`ICMT` transcript tag from a WAV buffer, if present..
- **`entries()`** — Returns the result of `[...byTranscript.values()].map(({ transcript, wavHash, pcmHash }) => ({ transcript, wav…`.
- **`clear()`** — Calls `byTranscript.clear()`, then calls `byHash.clear()`.

*Source: [fixtures.ts:598–650](../../../../../packages/vibestack/src/emulate/fixtures.ts#L598-L650)*
