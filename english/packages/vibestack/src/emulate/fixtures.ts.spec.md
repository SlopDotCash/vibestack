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

*Takes `value` and `out` (`string[]`).*

- **If** `value` is a string:
  - If `value`, appends `value` to `out`.
  - Returns.
- **If** `Array.isArray(value)`:
  - **For each `item` in `value`:**
    - Calls `collectTextParts(item, out)`.
  - Returns.
- Calls `asRecord(value)` (as `obj`).
- Returns if `obj` is missing or false.
- **For each `field` in `["text", "content", "prompt", "input", "query", "message", …`:**
  - If `field in obj`, calls `collectTextParts(obj[field], out)`.
- **If** `Array.isArray(obj.messages)`:
  - **For each `msg` in `obj.messages`:**
    - Calls `collectTextParts(msg, out)`.
- If `obj.body` is present, calls `collectTextParts(obj.body, out)`.

*Source: [fixtures.ts:93–111](../../../../../packages/vibestack/src/emulate/fixtures.ts#L93-L111)*

### `extractRequestText(req)`

*Takes `req`; returns `string`.*

Sets `parts` to `[]`, calls `collectTextParts(req, parts)`, and returns the result of `parts.join("\n")`.

*Source: [fixtures.ts:113–117](../../../../../packages/vibestack/src/emulate/fixtures.ts#L113-L117)*

### `extractModel(req)`

*Takes `req`; returns `string | undefined`.*

- Calls `asRecord(req)` (as `obj`).
- Returns `undefined` if `obj` is missing or false.
- Returns `obj.model` if `obj.model` is a string.
- Calls `asRecord(obj.body)` (as `body`).
- Returns `typeof body?.model === "string" ? body.model : undefined`.

*Source: [fixtures.ts:119–125](../../../../../packages/vibestack/src/emulate/fixtures.ts#L119-L125)*

### `extractPath(req)`

*Takes `req`; returns `string | undefined`.*

- Calls `asRecord(req)` (as `obj`).
- Returns `undefined` if `obj` is missing or false.
- Returns `obj.pathname` if `obj.pathname` is a string.
- Returns `obj.path` if `obj.path` is a string.
- Returns `obj.url` if `obj.url` is a string.
- Returns `undefined`.

*Source: [fixtures.ts:127–134](../../../../../packages/vibestack/src/emulate/fixtures.ts#L127-L134)*

### `extractTools(req)`

*Takes `req`; returns `readonly string[]`.*

- Sets `names` to `new Set<string>()`.
- Sets `inspect` to `(obj: Record<string, unknown> | undefined): void => { if (!obj) return; if (typeof …`.
- Calls `asRecord(req)` (as `top`).
- Calls `inspect(top)`.
- Calls `inspect(asRecord(top?.body))`.
- Returns `[...names]`.

*Source: [fixtures.ts:136–171](../../../../../packages/vibestack/src/emulate/fixtures.ts#L136-L171)*

### `extractTurn(req, callCount)`

*Takes `req` and `callCount` (`number`); returns `number`.*

Calls `asRecord(req)` (as `obj`), returns `obj.turn` if `typeof obj?.turn` is "number" and `obj.turn` is a finite number, and returns `callCount`.

*Source: [fixtures.ts:173–177](../../../../../packages/vibestack/src/emulate/fixtures.ts#L173-L177)*

### `describeRule(rule, index)`

*Takes `rule` (`CannedRule<TReq, TRes>`) and `index` (`number`); returns `string`.*

- Returns `rule.id` if `rule.id`.
- Sets `parts` to `[]`.
- If `rule.path` is present, appends ``path=${String(rule.path)}`` to `parts`.
- If `rule.model` is present, appends ``model=${String(rule.model)}`` to `parts`.
- If `rule.tool` is present, appends ``tool=${rule.tool}`` to `parts`.
- **If** `rule.textContains` is present:
  - Sets `needles` to `rule.textContains` when `Array.isArray(rule.textContains)`, otherwise `[rule.textContains]`.
  - Appends ``textContains=${JSON.stringify(needles)}`` to `parts`.
- If `rule.turn` is present, appends ``turn=${typeof rule.turn === "function" ? "<fn>" : String(r…` to `parts`.
- If `rule.callCount` is present, appends ``callCount=${typeof rule.callCount === "function" ? "<fn>" …` to `parts`.
- If `rule.match`, appends `"match=<fn>"` to `parts`.
- Returns `parts.length > 0 ? `rule[${index}](${parts.join(", ")})` : `rule[${index}]``.

*Source: [fixtures.ts:179–195](../../../../../packages/vibestack/src/emulate/fixtures.ts#L179-L195)*

### `summarizeRequest(req, callCount, turn)`

*Takes `req`, `callCount` (`number`), and `turn` (`number`); returns `string`.*

- Sets `parts` to `[`callCount=${callCount}`, `turn=${turn}`]`.
- Calls `extractPath(req)` (as `reqPath`).
- If `reqPath`, appends ``path=${JSON.stringify(reqPath)}`` to `parts`.
- Calls `extractModel(req)` (as `model`).
- If `model`, appends ``model=${JSON.stringify(model)}`` to `parts`.
- Calls `extractTools(req)` (as `tools`).
- If `tools` is non-empty, appends ``tools=${JSON.stringify(tools)}`` to `parts`.
- Calls `extractRequestText(req).trim()` (as `text`).
- **If** `text`:
  - Sets `preview` to ``${text.slice(0, 120)}...`` when `text.length` exceeds `120`, otherwise `text`.
  - Appends ``text=${JSON.stringify(preview)}`` to `parts`.
- Returns the result of `parts.join(", ")`.

*Source: [fixtures.ts:197–211](../../../../../packages/vibestack/src/emulate/fixtures.ts#L197-L211)*

### `matchesStringOrRegExp(pattern, value)`

*Takes `pattern` (`string | RegExp`) and `value` (`string | undefined`); returns `boolean`.*

Returns `false` if `value` is missing, returns `value === pattern` if `pattern` is a string, updates `pattern.lastIndex = 0`, and returns the result of `pattern.test(value)`.

*Source: [fixtures.ts:213–218](../../../../../packages/vibestack/src/emulate/fixtures.ts#L213-L218)*

### `createCannedMatcher(options)`

Create a deterministic rule-table matcher for LLM/tool/API QA fixtures.

*Takes `options` (`CannedMatcherOptions<TReq, TRes>`); returns `CannedMatcher<TReq, TRes>`.*

- Sets `strict` to `options.strict ?? true`.
- Sets `matcherName` to `options.name ?? "canned"`.
- Sets `totalCalls` to `0`.
- Sets `ruleHits` to `new Map<number, number>()`.
- Sets `callHistory` to `[]`.
- Sets `evalResponder` to `( responder: TRes | ((req: TReq, ctx: CannedMatchContext) => TRes), req: TReq, ctx:…`.
- **`reset()`:**
  - Updates `totalCalls = 0`.
  - Calls `ruleHits.clear()`.
  - Updates `callHistory.length = 0`.
- **`match(req)`:**
  - Sets `nextCall` to `totalCalls + 1`.
  - Calls `extractTurn(req, nextCall)` (as `turn`).
  - Calls `extractRequestText(req)` (as `reqText`).
  - Calls `extractModel(req)` (as `reqModel`).
  - Calls `extractPath(req)` (as `reqPath`).
  - Calls `extractTools(req)` (as `reqTools`).
  - **For let i = 0; i < options.rules.length; i += 1:**
    - Sets `rule` to `options.rules[i]`.
    - Sets `priorHits` to `ruleHits.get(i) ?? 0`.
    - Sets `ctx` to `{ callCount: nextCall, turn, ruleCallCount: priorHits + 1, }`.
    - If `rule.path` is present and `!matchesStringOrRegExp(rule.path, reqPath)`, skips to the next iteration.
    - If `rule.model` is present and `!matchesStringOrRegExp(rule.model, reqModel)`, skips to the next iteration.
    - If `rule.tool` is present and `!reqTools.includes(rule.tool)`, skips to the next iteration.
    - **If** `rule.turn` is present:
      - Sets `ok` to `rule.turn(turn)` when `rule.turn` is a function, otherwise `rule.turn === turn`.
      - If `ok` is missing or false, skips to the next iteration.
    - **If** `rule.callCount` is present:
      - Sets `ok` to `rule.callCount(nextCall)` when `rule.callCount` is a function, otherwise `rule.callCount ==…`.
      - If `ok` is missing or false, skips to the next iteration.
    - **If** `rule.textContains` is present:
      - Sets `needles` to `rule.textContains` when `Array.isArray(rule.textContains)`, otherwise `[rule.textContains]`.
      - Sets `haystack` to `reqText` when `rule.caseSensitive`, otherwise `reqText.toLowerCase()`.
      - Calls `needles.every((needle) => haystack.includes(rule.caseSensitive ? needle : needle.toLowe…` (as `allFound`).
      - If `allFound` is missing or false, skips to the next iteration.
    - If `rule.match` and `!rule.match(req, ctx)`, skips to the next iteration.
    - Updates `totalCalls = nextCall`.
    - Saves `i` in `ruleHits`.
    - Calls `describeRule(rule, i)` (as `ruleId`).
    - Appends `{ callCount: nextCall, turn, ruleId, req }` to `callHistory`.
    - If `rule.respond` is present, returns the result of `evalResponder(rule.respond, req, ctx)`.
    - **If** `rule.sequence` and `rule.sequence` is non-empty:
      - Calls `Math.min(priorHits, rule.sequence.length - 1)` (as `idx`).
      - Returns the result of `evalResponder(rule.sequence[idx]!, req, ctx)`.
    - Throws `Error`.
  - **If** `strict`:
    - Calls `options.rules.map((rule, idx) => describeRule(rule, idx))` (as `available`).
    - Throws `UnmatchedCannedRequestError`.
  - Updates `totalCalls = nextCall`.
  - Sets `ctx` to `{ callCount: nextCall, turn, ruleCallCount: 1 }`.
  - Appends `{ callCount: nextCall, turn, ruleId: "<fallback>", req }` to `callHistory`.
  - If `options.fallback`, returns the result of `options.fallback(req, ctx)`.
  - Returns `undefined`.

*Source: [fixtures.ts:221–313](../../../../../packages/vibestack/src/emulate/fixtures.ts#L221-L313)*

### `formatCannedSseStream(chunks, options?)`

Serialize an ordered sequence of SSE chunks into an `text/event-stream` wire payload (optionally terminated with `[DONE]`).

*Takes `chunks` (`readonly CannedSseChunk[]`) and optional `options` (`{ readonly doneSentinel?: boolean }`); returns `string`.*

- Sets `out` to `""`.
- **For each `chunk` in `chunks`:**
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

*Takes `buffers` (`readonly Uint8Array[]`); returns `number`.*

- Sets `crc` to `0xffffffff`.
- **For each `buf` in `buffers`:**
  - **For let i = 0; i < buf.length; i += 1:**
    - Updates `crc = CRC32_TABLE[(crc ^ buf[i]!) & 0xff]! ^ (crc >>> 8)`.
- Returns `(crc ^ 0xffffffff) >>> 0`.

*Source: [fixtures.ts:346–354](../../../../../packages/vibestack/src/emulate/fixtures.ts#L346-L354)*

### `makePngChunk(type, data)`

*Takes `type` (`string`) and `data` (`Uint8Array`); returns `Buffer`.*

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

*Takes optional `options` (`PngFixtureOptions`); returns `Buffer`.*

- Sets `width` to `options?.width ?? 16`.
- Sets `height` to `options?.height ?? 16`.
- Throws `Error` if `!Number.isInteger(width)` or `width` is below `1` or `width` exceeds `4096`.
- Throws `Error` if `!Number.isInteger(height)` or `height` is below `1` or `height` exceeds `4096`.
- Sets `rgba` to `options?.rgba ?? [64, 128, 224, 255]`.
- Calls `Math.max(0, Math.min(255, Math.round(rgba[0])))` (as `r`).
- Calls `Math.max(0, Math.min(255, Math.round(rgba[1])))` (as `g`).
- Calls `Math.max(0, Math.min(255, Math.round(rgba[2])))` (as `b`).
- Calls `Math.max(0, Math.min(255, Math.round(rgba[3])))` (as `a`).
- Sets `grid` to `options?.grid ?? false`.
- Calls `Buffer.alloc(13)` (as `ihdr`).
- Calls `ihdr.writeUInt32BE(width, 0)`.
- Calls `ihdr.writeUInt32BE(height, 4)`.
- Updates `ihdr[8] = 8`.
- Updates `ihdr[9] = 6`.
- Updates `ihdr[10] = 0`.
- Updates `ihdr[11] = 0`.
- Updates `ihdr[12] = 0`.
- Sets `stride` to `1 + width * 4`.
- Calls `Buffer.alloc(stride * height)` (as `raw`).
- **For let y = 0; y < height; y += 1:**
  - Sets `rowStart` to `y * stride`.
  - Updates `raw[rowStart] = 0`.
  - **For let x = 0; x < width; x += 1:**
    - Sets `px` to `rowStart + 1 + x * 4`.
    - Sets `onGrid` to `grid && (x === 0 || y === 0 || x % 16 === 0 || y % 16 === 0)`.
    - Updates `raw[px] = onGrid ? Math.max(0, r - 28) : r`.
    - Updates `raw[px + 1] = onGrid ? Math.max(0, g - 28) : g`.
    - Updates `raw[px + 2] = onGrid ? Math.max(0, b - 28) : b`.
    - Updates `raw[px + 3] = a`.
- Calls `deflateSync(raw)` (as `compressed`).
- Returns the result of `Buffer.concat([ PNG_SIGNATURE, makePngChunk("IHDR", ihdr), makePngChunk("IDAT", compres…`.

*Source: [fixtures.ts:377–424](../../../../../packages/vibestack/src/emulate/fixtures.ts#L377-L424)*

### `pcm16Tone(options?)`

Generate mono signed 16-bit little-endian PCM audio bytes for a deterministic sine tone.

*Takes optional `options` (`Pcm16ToneOptions`); returns `Buffer`.*

- Sets `durationMs` to `options?.durationMs ?? 250`.
- Sets `sampleRate` to `options?.sampleRate ?? 16_000`.
- Sets `frequencyHz` to `options?.frequencyHz ?? 440`.
- Calls `Math.max(0, Math.min(1, options?.amplitude ?? 0.25))` (as `amplitude`).
- Throws `Error` if `durationMs` is not finite or `durationMs` is at most `0`.
- Throws `Error` if `!Number.isInteger(sampleRate)` or `sampleRate` is below `1_000` or `sampleRate` exceeds `192_000`.
- Calls `Math.max(1, Math.round((sampleRate * durationMs) / 1000))` (as `totalSamples`).
- Calls `Buffer.alloc(totalSamples * 2)` (as `pcm`).
- Sets `scale` to `amplitude * 32_767`.
- **For let i = 0; i < totalSamples; i += 1:**
  - Sets `sample` to `0` when `frequencyHz` is at most `0`, otherwise `Math.round(Math.sin((2 * Math.PI * frequencyHz * i) / sample…`.
  - Calls `pcm.writeInt16LE(Math.max(-32_768, Math.min(32_767, sample)), i * 2)`.
- Returns `pcm`.

*Source: [fixtures.ts:439–460](../../../../../packages/vibestack/src/emulate/fixtures.ts#L439-L460)*

### `buildInfoListChunk(transcriptTag)`

*Takes `transcriptTag` (`string`); returns `Buffer`.*

- Calls `Buffer.from(`${transcriptTag}\0`, "utf8")` (as `textBytes`).
- Sets `pad` to `1` when `textBytes.byteLength % 2` is `1`, otherwise `0`.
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

*Takes `monoPcm` (`Buffer`) and optional `options` (`WavFixtureOptions`); returns `Buffer`.*

- Sets `sampleRate` to `options?.sampleRate ?? 16_000`.
- Sets `channels` to `options?.channels ?? 1`.
- Throws `Error` (``channels must be 1 or 2, got ${channels}``) if `!Number.isInteger(channels)` or `channels` is below `1` or `channels` exceeds `2`.
- Sets `pcm` to `monoPcm`.
- **If** `channels` is `2`:
  - Sets `sampleCount` to `monoPcm.byteLength / 2`.
  - Updates `pcm = Buffer.alloc(sampleCount * 4)`.
  - **For let i = 0; i < sampleCount; i += 1:**
    - Calls `monoPcm.readInt16LE(i * 2)` (as `sample`).
    - Calls `pcm.writeInt16LE(sample, i * 4)`.
    - Calls `pcm.writeInt16LE(sample, i * 4 + 2)`.
- Sets `bitsPerSample` to `16`.
- Sets `blockAlign` to `channels * (bitsPerSample / 8)`.
- Sets `byteRate` to `sampleRate * blockAlign`.
- Sets `dataPad` to `Buffer.alloc(1)` when `pcm.byteLength % 2` is `1`, otherwise `Buffer.alloc(0)`.
- Sets `infoChunk` to `buildInfoListChunk(options.transcriptTag)` when `options?.transcriptTag` is not `undefined`, otherwise `…`.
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
- Sets `bodySize` to `4 + fmtChunk.byteLength + dataHeader.byteLength + pcm.byteLength + dataPad.byteLeng…`.
- Calls `Buffer.alloc(12)` (as `riffHeader`).
- Calls `riffHeader.write("RIFF", 0, "ascii")`.
- Calls `riffHeader.writeUInt32LE(bodySize, 4)`.
- Calls `riffHeader.write("WAVE", 8, "ascii")`.
- Returns the result of `Buffer.concat([riffHeader, fmtChunk, dataHeader, pcm, dataPad, infoChunk])`.

*Source: [fixtures.ts:484–528](../../../../../packages/vibestack/src/emulate/fixtures.ts#L484-L528)*

### `createWavFixture(options?)`

Generate a valid RIFF/WAVE PCM16 audio buffer with optional RIFF `INFO/ICMT` transcript tag.

*Takes optional `options` (`WavFixtureOptions`); returns `Buffer`.*

Sets `channels` to `options?.channels ?? 1`, throws `Error` (``channels must be 1 or 2, got ${channels}``) if `!Number.isInteger(channels)` or `channels` is below `1` or `channels` exceeds `2`, and returns the result of `buildWavFromMonoPcm(pcm16Tone(options), options)`.

*Source: [fixtures.ts:531–537](../../../../../packages/vibestack/src/emulate/fixtures.ts#L531-L537)*

### `extractWavTranscriptTag(wav)`

Extract an embedded RIFF `LIST`/`INFO`/`ICMT` transcript tag from a WAV buffer, if present.

*Takes `wav` (`Uint8Array`); returns `string | undefined`.*

- Sets `buf` to `wav` when `Buffer.isBuffer(wav)`, otherwise `Buffer.from(wav.buffer, wav.byteOffset, wav.byteLength)`.
- Returns `undefined` if `buf.byteLength` is below `12`.
- Returns `undefined` if `buf.toString("ascii", 0, 4)` is not "RIFF" or `buf.toString("ascii", 8, 12)` is not "WAVE".
- Sets `offset` to `12`.
- **For offset + 8 <= buf.byteLength:**
  - Calls `buf.toString("ascii", offset, offset + 4)` (as `id`).
  - Calls `buf.readUInt32LE(offset + 4)` (as `size`).
  - Sets `dataStart` to `offset + 8`.
  - Calls `Math.min(buf.byteLength, dataStart + size)` (as `dataEnd`).
  - **If** `id` is "LIST" and `dataEnd - dataStart` is at least `4` and `buf.toString("ascii", dataStart, dataStart + 4)` is "INFO":
    - Sets `inner` to `dataStart + 4`.
    - **For inner + 8 <= dataEnd:**
      - Calls `buf.toString("ascii", inner, inner + 4)` (as `subId`).
      - Calls `buf.readUInt32LE(inner + 4)` (as `subSize`).
      - Sets `subStart` to `inner + 8`.
      - Calls `Math.min(dataEnd, subStart + subSize)` (as `subEnd`).
      - If `subId` is "ICMT", returns the result of `buf.toString("utf8", subStart, subEnd).replace(/\0+$/, "")`.
      - Updates `inner = subStart + subSize + (subSize % 2)`.
  - Updates `offset = dataStart + size + (size % 2)`.
- Returns `undefined`.

*Source: [fixtures.ts:540–567](../../../../../packages/vibestack/src/emulate/fixtures.ts#L540-L567)*

### `sha256Hex(bytes)`

*Takes `bytes` (`Uint8Array`); returns `string`.*

Returns the result of `createHash("sha256").update(bytes).digest("hex")`.

*Source: [fixtures.ts:587–589](../../../../../packages/vibestack/src/emulate/fixtures.ts#L587-L589)*

### `deterministicFrequency(transcript)`

*Takes `transcript` (`string`); returns `number`.*

Calls `createHash("sha256").update(transcript, "utf8").digest()` (as `hash`), then returns `260 + (hash.readUInt16BE(0) % 601)`.

*Source: [fixtures.ts:591–595](../../../../../packages/vibestack/src/emulate/fixtures.ts#L591-L595)*

### `createVoiceTranscriptMap(initialTranscripts?)`

Create a deterministic STT/TTS voice transcript map backed by WAV/PCM16 hashes and RIFF `ICMT` tags.

*Takes optional `initialTranscripts` (`readonly string[]`); returns `VoiceTranscriptMap`.*

- Sets `byTranscript` to `new Map<string, VoiceTranscriptEntry>()`.
- Sets `byHash` to `new Map<string, string>()`.
- Sets `register` to `(transcript: string, options?: Omit<WavFixtureOptions, "transcriptTag">): VoiceTran…`.
- **If** `initialTranscripts`:
  - **For each `transcript` in `initialTranscripts`:**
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
