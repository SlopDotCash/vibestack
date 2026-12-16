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

- When the value is a string:
  - If the value exists, appends the value to the out.
  - Returns.
- When `Array.isArray(value)`:
  - Walks through each item in the value:
    - Calls `collectTextParts(item, out)`.
  - Returns.
- Calls `asRecord(value)`.
- Returns if the object is missing.
- Walks through each field in `["text", "content", "prompt", "input", "query", "message", …`:
  - If `field in obj`, calls `collectTextParts(obj[field], out)`.
- When `Array.isArray(obj.messages)`:
  - Walks through each message in the object's messages:
    - Calls `collectTextParts(msg, out)`.
- If the object's body is present, calls `collectTextParts(obj.body, out)`.

*Source: [fixtures.ts:93–111](../../../../../packages/vibestack/src/emulate/fixtures.ts#L93-L111)*

### `extractRequestText(req)`

*Takes `req`; returns `string`.*

Sets the parts to an empty list, calls `collectTextParts(req, parts)`, and delegates to `parts.join("\n")`.

*Source: [fixtures.ts:113–117](../../../../../packages/vibestack/src/emulate/fixtures.ts#L113-L117)*

### `extractModel(req)`

*Takes `req`; returns `string | undefined`.*

- Calls `asRecord(req)`.
- Returns nothing (`undefined`) if the object is missing.
- Returns the object's model if the object's model is a string.
- Calls `asRecord(obj.body)`.
- Returns whether `typeof body?.model` is `"string" ? body.model : undefined`.

*Source: [fixtures.ts:119–125](../../../../../packages/vibestack/src/emulate/fixtures.ts#L119-L125)*

### `extractPath(req)`

*Takes `req`; returns `string | undefined`.*

- Calls `asRecord(req)`.
- Returns nothing (`undefined`) if the object is missing.
- Returns the object's pathname if the object's pathname is a string.
- Returns the object's path if the object's path is a string.
- Returns the object's URL when the object's URL is a string, otherwise returns nothing (`undefined`).

*Source: [fixtures.ts:127–134](../../../../../packages/vibestack/src/emulate/fixtures.ts#L127-L134)*

### `extractTools(req)`

*Takes `req`; returns `readonly string[]`.*

- Sets the names to whether `new Set<string>()`.
- Sets the inspect to `(obj: Record<string, unknown> | undefined): void => { if (!obj) return; if (typeof …`.
- Calls `asRecord(req)`.
- Calls `inspect(top)`.
- Calls `inspect(asRecord(top?.body))`.
- Returns `[...names]`.

*Source: [fixtures.ts:136–171](../../../../../packages/vibestack/src/emulate/fixtures.ts#L136-L171)*

### `extractTurn(req, callCount)`

*Takes `req` and `callCount` (`number`); returns `number`.*

Calls `asRecord(req)`, then returns the object's turn when `typeof obj?.turn` is "number" and the object's turn is a valid number, otherwise returns the call count.

*Source: [fixtures.ts:173–177](../../../../../packages/vibestack/src/emulate/fixtures.ts#L173-L177)*

### `describeRule(rule, index)`

*Takes `rule` (`CannedRule<TReq, TRes>`) and `index` (`number`); returns `string`.*

- Returns the rule's ID if `rule.id`.
- Sets the parts to an empty list.
- If the rule's path is present, appends ``path=${String(rule.path)}`` to the parts.
- If the rule's model is present, appends ``model=${String(rule.model)}`` to the parts.
- If the rule's tool is present, appends ``tool=${rule.tool}`` to the parts.
- When the rule's text contains is present:
  - Sets the needles to the rule's text contains when `Array.isArray(rule.textContains)`, otherwise `[rule.textContains]`.
  - Appends ``textContains=${JSON.stringify(needles)}`` to the parts.
- If the rule's turn is present, appends whether ``turn=${typeof rule.turn === "function" ? "<fn>" : String(r…` to the parts.
- If the rule's call count is present, appends whether ``callCount=${typeof rule.callCount === "function" ? "<fn>" …` to the parts.
- If `rule.match`, appends "match=<fn>" to the parts.
- Returns whether the parts' length exceeds `0 ? `rule[${index}](${parts.join(", ")})` : `rule[${index}]``.

*Source: [fixtures.ts:179–195](../../../../../packages/vibestack/src/emulate/fixtures.ts#L179-L195)*

### `summarizeRequest(req, callCount, turn)`

*Takes `req`, `callCount` (`number`), and `turn` (`number`); returns `string`.*

- Sets the parts to `[`callCount=${callCount}`, `turn=${turn}`]`.
- Calls `extractPath(req)`.
- If the request path exists, appends ``path=${JSON.stringify(reqPath)}`` to the parts.
- Calls `extractModel(req)`.
- If the model exists, appends ``model=${JSON.stringify(model)}`` to the parts.
- Calls `extractTools(req)`.
- If the tools is non-empty, appends ``tools=${JSON.stringify(tools)}`` to the parts.
- Calls `extractRequestText(req).trim()`.
- When the text exists:
  - Sets the preview to ``${text.slice(0, 120)}...`` when the text's length exceeds 120, otherwise the text.
  - Appends ``text=${JSON.stringify(preview)}`` to the parts.
- Delegates to `parts.join(", ")`.

*Source: [fixtures.ts:197–211](../../../../../packages/vibestack/src/emulate/fixtures.ts#L197-L211)*

### `matchesStringOrRegExp(pattern, value)`

*Takes `pattern` (`string | RegExp`) and `value` (`string | undefined`); returns `boolean`.*

Returns false if the value is missing, returns whether the value is the pattern if the pattern is a string, updates `pattern.lastIndex = 0`, and delegates to `pattern.test(value)`.

*Source: [fixtures.ts:213–218](../../../../../packages/vibestack/src/emulate/fixtures.ts#L213-L218)*

### `createCannedMatcher(options)`

Create a deterministic rule-table matcher for LLM/tool/API QA fixtures.

*Takes `options` (`CannedMatcherOptions<TReq, TRes>`); returns `CannedMatcher<TReq, TRes>`.*

- Sets the strict to `options.strict ?? true`.
- Sets the matcher name to options.name ?? "canned.
- Sets the total calls to 0.
- Sets the rule hits to whether `new Map<number, number>()`.
- Sets the call history to an empty list.
- Sets the eval responder to `( responder: TRes | ((req: TReq, ctx: CannedMatchContext) => TRes), req: TReq, ctx:…`.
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
    - Sets the prior hits to `ruleHits.get(i) ?? 0`.
    - Sets the ctx to `{ callCount: nextCall, turn, ruleCallCount: priorHits + 1, }`.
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
            - Sets the needles to the rule's text contains when `Array.isArray(rule.textContains)`, otherwise `[rule.textContains]`.
            - Sets the haystack to the request text when `rule.caseSensitive`, otherwise `reqText.toLowerCase()`.
            - Calls `needles.every((needle) => haystack.includes(rule.caseSensitive ? needle : needle.toLowe…`.
            - If the all found is missing, skips to the next iteration.
          - When `!(rule.match && !rule.match(req, ctx))`:
            - Updates the total calls to the next call.
            - Saves the i in the rule hits.
            - Calls `describeRule(rule, i)`.
            - Appends `{ callCount: nextCall, turn, ruleId, req }` to the call history.
            - If the rule's respond is present, delegates to `evalResponder(rule.respond, req, ctx)`.
            - When `rule.sequence` and the rule's sequence is non-empty:
              - Calls `Math.min(priorHits, rule.sequence.length - 1)`.
              - Delegates to `evalResponder(rule.sequence[idx]!, req, ctx)`.
            - Throws an error.
  - When the strict exists:
    - Calls `options.rules.map((rule, idx) => describeRule(rule, idx))`.
    - Throws `UnmatchedCannedRequestError`.
  - Updates the total calls to the next call.
  - Sets the ctx to `{ callCount: nextCall, turn, ruleCallCount: 1 }`.
  - Appends whether `{ callCount: nextCall, turn, ruleId: "<fallback>", req }` to the call history.
  - If `options.fallback`, delegates to `options.fallback(req, ctx)`.
  - Returns nothing (`undefined`).

*Source: [fixtures.ts:221–313](../../../../../packages/vibestack/src/emulate/fixtures.ts#L221-L313)*

### `formatCannedSseStream(chunks, options?)`

Serialize an ordered sequence of SSE chunks into an `text/event-stream` wire payload (optionally terminated with `[DONE]`).

*Takes `chunks` (`readonly CannedSseChunk[]`) and optional `options` (`{ readonly doneSentinel?: boolean }`); returns `string`.*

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

*Takes `buffers` (`readonly Uint8Array[]`); returns `number`.*

- Sets the crc to `0xffffffff`.
- Walks through each buf in the buffers:
  - For let i = 0; i < buf.length; i += 1:
    - Updates the crc to whether `CRC32_TABLE[(crc ^ buf[i]!) & 0xff]! ^ (crc >>> 8)`.
- Returns whether `(crc ^ 0xffffffff) >>> 0`.

*Source: [fixtures.ts:346–354](../../../../../packages/vibestack/src/emulate/fixtures.ts#L346-L354)*

### `makePngChunk(type, data)`

*Takes `type` (`string`) and `data` (`Uint8Array`); returns `Buffer`.*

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

- Sets the width to `options?.width ?? 16`.
- Sets the height to `options?.height ?? 16`.
- Throws an error (`PNG width must be an integer between 1 and 4096, got ${width}`) if `!Number.isInteger(width)` or the width is below 1 or the width exceeds 4096.
- Throws an error (`PNG height must be an integer between 1 and 4096, got ${height}`) if `!Number.isInteger(height)` or the height is below 1 or the height exceeds 4096.
- Sets the rgba to `options?.rgba ?? [64, 128, 224, 255]`.
- Calls `Math.max(0, Math.min(255, Math.round(rgba[0])))`.
- Calls `Math.max(0, Math.min(255, Math.round(rgba[1])))`.
- Calls `Math.max(0, Math.min(255, Math.round(rgba[2])))`.
- Calls `Math.max(0, Math.min(255, Math.round(rgba[3])))`.
- Sets the grid to `options?.grid ?? false`.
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
    - Sets the on grid to whether the grid exists and the x is 0 or the y is 0 or `x % 16` is 0 or `y % 16` is 0.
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

- Sets the duration milliseconds to `options?.durationMs ?? 250`.
- Sets the sample rate to `options?.sampleRate ?? 16_000`.
- Sets the frequency hz to `options?.frequencyHz ?? 440`.
- Calls `Math.max(0, Math.min(1, options?.amplitude ?? 0.25))`.
- Throws an error (`durationMs must be a positive number, got ${durationMs}`) if the duration milliseconds is not a valid number or the duration milliseconds is at most 0.
- Throws an error if `!Number.isInteger(sampleRate)` or the sample rate is below `1_000` or the sample rate exceeds `192_000`.
- Calls `Math.max(1, Math.round((sampleRate * durationMs) / 1000))`.
- Calls `Buffer.alloc(totalSamples * 2)`.
- Sets the scale to `amplitude * 32_767`.
- For let i = 0; i < totalSamples; i += 1:
  - Sets the sample to 0 when the frequency hz is at most 0, otherwise `Math.round(Math.sin((2 * Math.PI * frequencyHz * i) / sample…`.
  - Calls `pcm.writeInt16LE(Math.max(-32_768, Math.min(32_767, sample)), i * 2)`.
- Returns the pcm.

*Source: [fixtures.ts:439–460](../../../../../packages/vibestack/src/emulate/fixtures.ts#L439-L460)*

### `buildInfoListChunk(transcriptTag)`

*Takes `transcriptTag` (`string`); returns `Buffer`.*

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

- Sets the sample rate to `options?.sampleRate ?? 16_000`.
- Sets the channels to `options?.channels ?? 1`.
- Throws an error (`channels must be 1 or 2, got ${channels}`) if `!Number.isInteger(channels)` or the channels is below 1 or the channels exceeds 2.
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

Sets the channels to `options?.channels ?? 1`, throws an error (`channels must be 1 or 2, got ${channels}`) if `!Number.isInteger(channels)` or the channels is below 1 or the channels exceeds 2, and delegates to `buildWavFromMonoPcm(pcm16Tone(options), options)`.

*Source: [fixtures.ts:531–537](../../../../../packages/vibestack/src/emulate/fixtures.ts#L531-L537)*

### `extractWavTranscriptTag(wav)`

Extract an embedded RIFF `LIST`/`INFO`/`ICMT` transcript tag from a WAV buffer, if present.

*Takes `wav` (`Uint8Array`); returns `string | undefined`.*

- Sets the buf to the wav when `Buffer.isBuffer(wav)`, otherwise `Buffer.from(wav.buffer, wav.byteOffset, wav.byteLength)`.
- Returns nothing (`undefined`) if the buf's byte length is below 12.
- Returns nothing (`undefined`) if `buf.toString("ascii", 0, 4)` is not "RIFF" or `buf.toString("ascii", 8, 12)` is not "WAVE".
- Sets the offset to 12.
- While `offset + 8` is at most the buf's byte length:
  - Calls `buf.toString("ascii", offset, offset + 4)`.
  - Calls `buf.readUInt32LE(offset + 4)`.
  - Sets the data start to `offset + 8`.
  - Calls `Math.min(buf.byteLength, dataStart + size)`.
  - When the ID is "LIST" and the data end minus the data start is at least 4 and `buf.toString("ascii", dataStart, dataStart + 4)` is "INFO":
    - Sets the inner to `dataStart + 4`.
    - While `inner + 8` is at most the data end:
      - Calls `buf.toString("ascii", inner, inner + 4)`.
      - Calls `buf.readUInt32LE(inner + 4)`.
      - Sets the sub start to `inner + 8`.
      - Calls `Math.min(dataEnd, subStart + subSize)`.
      - If the sub ID is "ICMT", delegates to `buf.toString("utf8", subStart, subEnd).replace(/\0+$/, "")`.
      - Updates the inner to `subStart + subSize + (subSize % 2)`.
  - Updates the offset to `dataStart + size + (size % 2)`.
- Returns nothing (`undefined`).

*Source: [fixtures.ts:540–567](../../../../../packages/vibestack/src/emulate/fixtures.ts#L540-L567)*

### `sha256Hex(bytes)`

*Takes `bytes` (`Uint8Array`); returns `string`.*

Delegates to `createHash("sha256").update(bytes).digest("hex")`.

*Source: [fixtures.ts:587–589](../../../../../packages/vibestack/src/emulate/fixtures.ts#L587-L589)*

### `deterministicFrequency(transcript)`

*Takes `transcript` (`string`); returns `number`.*

Calls `createHash("sha256").update(transcript, "utf8").digest()`, then returns `260 + (hash.readUInt16BE(0) % 601)`.

*Source: [fixtures.ts:591–595](../../../../../packages/vibestack/src/emulate/fixtures.ts#L591-L595)*

### `createVoiceTranscriptMap(initialTranscripts?)`

Create a deterministic STT/TTS voice transcript map backed by WAV/PCM16 hashes and RIFF `ICMT` tags.

*Takes optional `initialTranscripts` (`readonly string[]`); returns `VoiceTranscriptMap`.*

- Sets the by transcript to whether `new Map<string, VoiceTranscriptEntry>()`.
- Sets the by hash to whether `new Map<string, string>()`.
- Sets the register to whether `(transcript: string, options?: Omit<WavFixtureOptions, "transcriptTag">): VoiceTran…`.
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
- **`entries()`** — Delegates to `[...byTranscript.values()].map(({ transcript, wavHash, pcmHash }) => ({ transcript, wav…`.
- **`clear()`** — Calls `byTranscript.clear()`, then calls `byHash.clear()`.

*Source: [fixtures.ts:598–650](../../../../../packages/vibestack/src/emulate/fixtures.ts#L598-L650)*
