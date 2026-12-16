# packs.ts

*Source: [packages/vibestack/src/remote/packs.ts](../../../../../packages/vibestack/src/remote/packs.ts) · TypeScript · rev `b011e240e9fc`*

## Types & Contracts

- **`PackRemote`** *(interface)* — readonly `apiUrl: string`, readonly `token: string`, readonly `mode: "rw" | "r"`, readonly `slug?: string` · [packs.ts:13](../../../../../packages/vibestack/src/remote/packs.ts#L13)
- **`PackRef`** *(interface)* — A published pack: its key, size, entry count and when it was published. (readonly `sha256: string`, readonly `bytes: number`, readonly `entries: number`, readonly `at: string`) · [packs.ts:15](../../../../../packages/vibestack/src/remote/packs.ts#L15)
- **`EntryFormat`** *(type)* — How a spec entry file holds its result, by the cache.ts that wrote it: "keyed" is a line of JSON saying how it was keyed and then the JSON of the result; "plain" is the JSON of the result alone, which older checkouts still write. A reader of one deletes an entry of the other, so they are never mixed in a pack or a slot. ("keyed" | "plain") · [packs.ts:21](../../../../../packages/vibestack/src/remote/packs.ts#L21)
- **`Published`** *(interface)* — A pack this box published, and the format of every entry in it. (readonly `format: EntryFormat`) · [packs.ts:24](../../../../../packages/vibestack/src/remote/packs.ts#L24)
- **`Ledger`** *(interface)* — Per repo, per box: the box it belongs to, packs settled (sha256 -> when: imported, refused, gone, or this box's own once merged or aged out), packs this box published, "<slug>/<name>" entries not yet published, and per slug the format its worktrees last wrote. A published pack settled after its `at` is no longer this box's, and a ledger of another `box` (the image this box was made from) owns none. exchange() returns the whole of `box`, `imported` and `published`: a caller stores them as returned and merges only `fresh`; `reads` is the caller's. (readonly `box: string`, readonly `imported: Readonly<Record<string, string>>`, readonly `published: readonly Published[]`, readonly `fresh: readonly string[]`, readonly `reads: Readonly<Record<string, EntryFormat>>`) · [packs.ts:32–38](../../../../../packages/vibestack/src/remote/packs.ts#L32-L38)
- **`PackEntry`** *(interface)* — One file in a pack: `name` is "<slug>/<entry name>". (readonly `name: string`, readonly `bytes: Uint8Array`) · [packs.ts:41](../../../../../packages/vibestack/src/remote/packs.ts#L41)
- **`BoxCache`** *(interface)* — The machine's cache credentials as a box holds them: the box token when the machine has one, else its write token. (readonly `apiUrl: string`, readonly `token: string`, readonly `role: "box" | "write"`) · [packs.ts:43](../../../../../packages/vibestack/src/remote/packs.ts#L43)
- **`Exchanged`** *(interface)* — readonly `ledger: Ledger`, readonly `pulled: number`, readonly `pulledBytes: number`, readonly `pushed: number`, readonly `pushedBytes: number`, readonly `rejected: number`, readonly `landed: number`, readonly `merged: number`, readonly `trouble: string | null` · [packs.ts:45–61](../../../../../packages/vibestack/src/remote/packs.ts#L45-L61)
- **`Round`** *(interface)* — One exchange's requests: none starts once `halted` says why (the deadline passed, or the worker turned the token away). (readonly `remote: PackRemote`, readonly `deadline: number`, readonly `failures: string[]`, `halted: string | null`) · [packs.ts:267–272](../../../../../packages/vibestack/src/remote/packs.ts#L267-L272)
- **`Reply`** *(interface)* — readonly `status: number`, readonly `body: Buffer` · [packs.ts:274](../../../../../packages/vibestack/src/remote/packs.ts#L274)
- **`Fetched`** *(type)* — { readonly kind: "entries"; readonly entries: PackEntry[]; readonly bytes: number } | { readonly kind: "gone" | "bad" } · [packs.ts:391](../../../../../packages/vibestack/src/remote/packs.ts#L391)

## Behavior

### `ENTRY_FORMATS`

*Returns `readonly EntryFormat[]`.*

Sets the entry formats (`ENTRY_FORMATS`) to `["keyed", "plain"]`.

*Source: [packs.ts:22](../../../../../packages/vibestack/src/remote/packs.ts#L22)*

### `emptyLedger`

*Returns `Ledger`.*

Sets the empty ledger to `{ box: "", imported: {}, published: [], fresh: [], reads: {} }`.

*Source: [packs.ts:39](../../../../../packages/vibestack/src/remote/packs.ts#L39)*

### `MAGIC`

Calls `Buffer.from("vspack1")`.

*Source: [packs.ts:63](../../../../../packages/vibestack/src/remote/packs.ts#L63)*

### `sha256(value)`

*Takes `value` (`string | Uint8Array`).*

Delegates to `createHash("sha256").update(value).digest("hex")`.

*Source: [packs.ts:95](../../../../../packages/vibestack/src/remote/packs.ts#L95)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [packs.ts:96](../../../../../packages/vibestack/src/remote/packs.ts#L96)*

### `sleep(ms)`

*Takes `ms` (`number`); returns `Promise<unknown>`.*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [packs.ts:97](../../../../../packages/vibestack/src/remote/packs.ts#L97)*

### `breathe()`

Lets the owner's other work (its client's link, its timers) run between two entries.

*Returns `Promise<unknown>`.*

Returns `new Promise((resolve) => setImmediate(resolve))`.

*Source: [packs.ts:99](../../../../../packages/vibestack/src/remote/packs.ts#L99)*

### `u32(value)`

*Takes `value` (`number`).*

Calls `Buffer.alloc(4)`, calls `out.writeUInt32BE(value)`, and returns the out.

*Source: [packs.ts:100](../../../../../packages/vibestack/src/remote/packs.ts#L100)*

### `framed(name, bytes)`

*Takes `name` (`string`) and `bytes` (`number`).*

Returns `8 + Buffer.byteLength(name) + bytes`.

*Source: [packs.ts:101](../../../../../packages/vibestack/src/remote/packs.ts#L101)*

### `endpoint(apiUrl, target, slug?)`

*Takes `apiUrl` (`string`), `target` (`string`), and optional `slug` (`string`); returns `string`.*

Returns ``${apiUrl.replace(/\/+$/, "")}/v8/artifacts${target}?slug=${encodeURIComponent(slug)}``.

*Source: [packs.ts:102](../../../../../packages/vibestack/src/remote/packs.ts#L102)*

### `pack(entries)`

The archive format: "vspack1", then per entry a u32 name length, the UTF-8 name, a u32 byte length and the bytes.

*Takes `entries` (`readonly PackEntry[]`); returns `Buffer`.*

Delegates to `Buffer.concat([MAGIC, ...entries.flatMap(({ name, bytes }) => { const encoded = Buffer.…`.

*Source: [packs.ts:105–110](../../../../../packages/vibestack/src/remote/packs.ts#L105-L110)*

### `unpack(bytes)`

The entries of a pack, in order; throws on anything that is not exactly a pack.

*Takes `bytes` (`Uint8Array`); returns `PackEntry[]`.*

- Calls `Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)`.
- Throws an error ("not a pack") if `!buffer.subarray(0, MAGIC.length).equals(MAGIC)`.
- Sets the decoder to `new TextDecoder("utf-8", { fatal: true })`.
- Sets the at to the magic's length.
- Sets the field to `(length: number) => { if (at + length > buffer.length) throw new Error("truncated p…`.
- Sets the entries to an empty list.
- While the at is below the buffer's length:
  - Calls `decoder.decode(field(field(4).readUInt32BE()))`.
  - Appends `{ name, bytes: field(field(4).readUInt32BE()) }` to the entries.
- Returns the entries.

*Source: [packs.ts:113–129](../../../../../packages/vibestack/src/remote/packs.ts#L113-L129)*

### `isAsciiSpace(byte)`

*Takes `byte` (`number`); returns `boolean`.*

Returns whether the byte is `0x20` or the byte is `0x09` or the byte is `0x0a` or the byte is `0x0d`.

*Source: [packs.ts:131](../../../../../packages/vibestack/src/remote/packs.ts#L131)*

### `isJson(text)`

*Takes `text` (`Buffer`); returns `boolean`.*

- When the text's length is at most the parsed text (`PARSED_TEXT`):
  - Calls `JSON.parse(text.toString("utf8"))`.
  - Returns true.
- Sets the start to 0.
- Sets the end to `text.length - 1`.
- While the start is at most the end and `isAsciiSpace(text[start]!)`:
  - Increments the start.
- While the end is at least the start and `isAsciiSpace(text[end]!)`:
  - Decrements the end.
- Returns false if the start is at least the end.
- Sets the first to the entry for the start in text.
- Sets the last to the entry for the end in text.
- Returns whether the first is 123 and the last is 125 or the first is 91 and the last is 93.

*Source: [packs.ts:133–142](../../../../../packages/vibestack/src/remote/packs.ts#L133-L142)*

### `isWhy(line, stage)`

*Takes `line` (`Buffer`) and `stage` (`string`); returns `boolean`.*

- Returns false if the line's length exceeds the why text (`WHY_TEXT`).
- Tries the following:
  - Calls `JSON.parse(line.toString("utf8"))`.
  - Returns whether `isRecord(why)` and the why's stage is the stage and `isRecord(why.parts)`.
  On failure:
    - Returns false.

*Source: [packs.ts:144–152](../../../../../packages/vibestack/src/remote/packs.ts#L144-L152)*

### `entryFormat(name, bytes)`

The format of an entry file, or null for anything a cache.ts would delete on read: the name is a spec entry's (printable ASCII, at most 255 bytes) and the bytes decompress, to a first line of JSON whose `stage` is the name's prefix and whose `parts` is an object followed by JSON ("keyed"), or to one JSON value ("plain"). A result past 16 MiB is not parsed: it must open and close as an object or an array, and decompressing it whole has already shown it was not cut short.

*Takes `name` (`string`) and `bytes` (`Uint8Array`); returns `EntryFormat | null`.*

- Sets the match to `ENTRY_FILE.exec(name)` when the name's length is at most the name bytes (`NAME_BYTES`), otherwise nothing (`null`).
- Returns nothing (`null`) if the match is missing.
- Tries the following:
  - Sets the text to whether `match[2]` is `"zst" ? zstdDecompressSync(bytes, { maxOutputLength: MAX_ENTRY_TEXT })…`.
  - Calls `text.indexOf(10)`.
  - Returns `isJson(text.subarray(end + 1)) ? "keyed" : null` when the end is at least 0 and `isWhy(text.subarray(0, end), match[1]!)`, otherwise returns `isJson(text) ? "plain" : null`.
  On failure:
    - Returns nothing (`null`).

*Source: [packs.ts:161–172](../../../../../packages/vibestack/src/remote/packs.ts#L161-L172)*

### `admit(name, bytes, format)`

The boundary check for an entry file that came from another box, or goes to one: it is what a cache.ts reading `format` keeps.

*Takes `name` (`string`), `bytes` (`Uint8Array`), and `format` (`EntryFormat`); returns `boolean`.*

Returns whether `entryFormat(name, bytes)` is the format.

*Source: [packs.ts:175](../../../../../packages/vibestack/src/remote/packs.ts#L175)*

### `platformClass(node)`

Boxes share spec results only within one class: OS release, CPU architecture and the exact Node version the commands run under (`node`, with or without a leading "v"), which is not the box agent's own.

*Takes `node` (`string`); returns `string`.*

Sets the release to `["/etc/os-release", "/usr/lib/os-release"].map((file) => { try { return fs.readFile…`, sets the field to `(key: string) => release.match(new RegExp(`^${key}=["']?([^"'\\n]*)`, "m"))?.[1] ??…`, and delegates to `sha256(["vs-platform-v1", field("ID"), field("VERSION_ID"), process.arch, node.replace(…`.

*Source: [packs.ts:181–185](../../../../../packages/vibestack/src/remote/packs.ts#L181-L185)*

### `boxId()`

What names this box among the boxes of its machine: boat's id for the sandbox, else the host's name.

*Returns `string`.*

Returns whether `process.env.BOAT_ID` or `os.hostname()`.

*Source: [packs.ts:188](../../../../../packages/vibestack/src/remote/packs.ts#L188)*

### `slotOf(id)`

The writer slot a box with this id publishes to.

*Takes `id` (`string`); returns `number`.*

Returns `createHash("sha256").update(id).digest().readUInt32BE(0) % SLOTS`.

*Source: [packs.ts:191](../../../../../packages/vibestack/src/remote/packs.ts#L191)*

### `slotKey(repoKey, platform, format, slot)`

The remote key of one writer slot's index: the packs of one entry format.

*Takes `repoKey` (`string`), `platform` (`string`), `format` (`EntryFormat`), and `slot` (`number`); returns `string`.*

Delegates to `sha256(`vs-spec-slot-v2\0${repoKey}\0${platform}\0${format}\0${slot}`)`.

*Source: [packs.ts:194–195](../../../../../packages/vibestack/src/remote/packs.ts#L194-L195)*

### `specPathPart(part)`

Whether a directory name may lie on the way to a spec cache directory: never node_modules, and nothing hidden but `.spec-cache` itself.

*Takes `part` (`string`); returns `boolean`.*

Returns whether the part is the spec cache (`SPEC_CACHE`) or the part is not "node_modules" and the part does not start with ".".

*Source: [packs.ts:198](../../../../../packages/vibestack/src/remote/packs.ts#L198)*

### `poolPath(item)`

Where "<slug>/<name>" belongs in a pool, or null. A slug is a worktree-relative spec cache directory with "/" as "~": at most 8 parts of letters, digits and "._@+-", one of them ".spec-cache", none of them "node_modules" or another hidden name (".", "..", ".git", ".cache"). Seeding turns a slug back into a directory, so nothing else may name one.

*Takes `item` (`string`); returns `{ slug: string; name: string; } | null`.*

Calls `item.split("/")`, returns nothing (`null`) if the slug is missing or the name is missing or the extra is present or the slug's length exceeds the slug bytes (`SLUG_BYTES`) or the name's length exceeds the name bytes (`NAME_BYTES`) or `!ENTRY_FILE.test…`, calls `slug.split("~")`, and returns `parts.length <= SLUG_PARTS && parts.includes(SPEC_CACHE) && parts.every((part) => SLUG_PA…`.

*Source: [packs.ts:205–210](../../../../../packages/vibestack/src/remote/packs.ts#L205-L210)*

### `boxCache(home)`

What a box's copy of turbo-cache.json grants: its box token when it has one, never the write token beside it.

*Takes `home` (`string`); returns `BoxCache | null`.*

- Sets the cache to nothing (`undefined`).
- Tries to updates the cache to `JSON.parse(fs.readFileSync(path.join(home, ".config", "vibe…`; if that fails, returns nothing (`null`).
- Returns nothing (`null`) if `!isRecord(cache)` or the cache's API URL is not a string.
- Returns `{ apiUrl: cache.apiUrl, token: cache.boxToken, role: "box" }` when the cache's box token is a string, otherwise returns whether `typeof cache.writeToken` is `"string" ? { apiUrl: cache.apiUrl, token: cache.writeToken, r…`.

*Source: [packs.ts:213–219](../../../../../packages/vibestack/src/remote/packs.ts#L213-L219)*

### `refused(cache)`

Whether the cache worker turns this token away: true only when /v8/artifacts/status answers 401 or 403, so a worker that cannot be reached refuses nothing.

*Takes `cache` (`Pick<PackRemote, "apiUrl" | "token">`); asynchronously returns `Promise<boolean>`.*

- Tries the following:
  - Awaits `fetch(endpoint(cache.apiUrl, "/status"), { signal: AbortSignal.timeout(PROBE_MS), heade…`.
  - Awaits `response.body?.cancel()`.
  - Returns whether the response's status is 401 or the response's status is 403.
  On failure:
    - Returns false.

*Source: [packs.ts:222–230](../../../../../packages/vibestack/src/remote/packs.ts#L222-L230)*

### `isPackRef(value)`

*Takes `value`; returns `boolean`.*

Returns whether `isRecord(value)` and the value's sha256 is a string and `SHA256.test(value.sha256)` and `Numbe…`.

*Source: [packs.ts:232–237](../../../../../packages/vibestack/src/remote/packs.ts#L232-L237)*

### `oldestFirst(refs)`

*Takes `refs` (`readonly R[]`); returns `R[]`.*

Delegates to `[...refs].sort((a, b) => Date.parse(a.at) - Date.parse(b.at) || (a.sha256 < b.sha256 ? …`.

*Source: [packs.ts:239](../../../../../packages/vibestack/src/remote/packs.ts#L239)*

### `parseSlot(body)`

A slot's packs, the newest SLOT_REFS of them; [] for a body that is not a slot.

*Takes `body` (`Buffer`); returns `PackRef[]`.*

- Tries the following:
  - Calls `JSON.parse(body.toString("utf8"))`.
  - Returns whether `isRecord(slot)` and the slot's v is 1 and `Array.isArray(slot.packs) ? oldestFirst(slot.packs.filt…`.
  On failure:
    - Returns an empty list.

*Source: [packs.ts:242–250](../../../../../packages/vibestack/src/remote/packs.ts#L242-L250)*

### `union(lists, now)`

Every listed pack once, younger than KEEP_MS, oldest first.

*Takes `lists` (`readonly (readonly PackRef[])[]`) and `now` (`number`); returns `PackRef[]`.*

- Sets the by key to whether `new Map<string, PackRef>()`.
- Walks through each reference in `lists.flat()`:
  - If the by key does not contain its sha256 and the now minus `Date.parse(ref.at)` is below the keep milliseconds (`KEEP_MS`), saves its sha256 in the by key.
- Delegates to `oldestFirst([...byKey.values()])`.

*Source: [packs.ts:253–257](../../../../../packages/vibestack/src/remote/packs.ts#L253-L257)*

### `each(items, width, work)`

*Takes `items` (`readonly T[]`), `width` (`number`), and `work` (`(item: T) => Promise<void>`).*

Sets the next to 0, then runs `Array.from({ length: Math.min(width, items.length) }, async…` concurrently.

*Source: [packs.ts:259–264](../../../../../packages/vibestack/src/remote/packs.ts#L259-L264)*

### `over(round)`

*Takes `round` (`Round`); returns `boolean`.*

If the current time is at least the round's deadline, updates `round.halted ??= "stopped at its deadline, the next round goes on"`, then returns whether the round's halted is set.

*Source: [packs.ts:276–279](../../../../../packages/vibestack/src/remote/packs.ts#L276-L279)*

### `pause(round, ms)`

*Takes `round` (`Round`) and `ms` (`number`); returns `Promise<unknown>`.*

Delegates to `sleep(Math.max(0, Math.min(ms, round.deadline - Date.now())))`.

*Source: [packs.ts:280](../../../../../packages/vibestack/src/remote/packs.ts#L280)*

### `readBoundedBody(response, limit)`

One Turbo v8 request, retried on a 5xx or a network failure and cut off at the round's deadline. Null when it did not happen (every try failed, or the round is halted); status 413 for an answer longer than `limit`.

*Takes `response` (`Response`) and `limit` (`number`); asynchronously returns `Promise<any>`.*

- Parses `response.headers.get("content-length") ?? 0` as a number.
- When the declared is a valid number exceeding the limit:
  - Awaits `response.body?.cancel()`.
  - Returns nothing (`null`).
- When the response's body is missing:
  - Calls `Buffer.from(await response.arrayBuffer())`.
  - Returns whether the body's length exceeds `limit ? null : body`.
- Calls `response.body.getReader()`.
- Sets the chunks to an empty list.
- Sets the total to 0.
- Runs with guaranteed cleanup:
  - For ; ; :
    - Awaits `reader.read()`.
    - If the done exists, exits the loop.
    - Updates `total += value.byteLength`.
    - When the total exceeds the limit:
      - Awaits `reader.cancel()`.
      - Returns nothing (`null`).
    - Appends `Buffer.from(value.buffer, value.byteOffset, value.byteLengt…` to the chunks.
  - Returns whether `chunks.length === 1 ? chunks[0]! : Buffer.concat(chunks, total)`.
  Always afterwards: calls `reader.releaseLock()`.

*Source: [packs.ts:286–314](../../../../../packages/vibestack/src/remote/packs.ts#L286-L314)*

### `send(round, method, target, body?, limit?)`

*Takes `round` (`Round`), `method` (`"GET" | "PUT" | "POST"`), `target` (`string`), optional `body` (`Uint8Array | string`), and optional `limit` (`number`); asynchronously returns `Promise<Reply | null>`.*

- Sets the why to "".
- For let attempt = 0; attempt < TRIES; attempt++:
  - If the attempt exceeds 0, awaits `pause(round, BACKOFF_MS * 2 ** (attempt - 1))`.
  - Returns nothing (`null`) if `over(round)`.
  - Tries the following:
    - Awaits `fetch(endpoint(round.remote.apiUrl, target, round.remote.slug), { method, signal: Abort…`.
    - Awaits `readBoundedBody(response, limit)` (One Turbo v8 request, retried on a 5xx or a network failure and cut off at the round's deadline. Null when it did not happen (every try failed, or the round is halted); status 413 for an answer longer than `limit`.).
    - Returns `{ status: 413, body: Buffer.alloc(0) }` if the bytes is not set.
    - Sets the reply to `{ status: response.status, body: bytes }`.
    - When the reply's status is 401 or the reply's status is 403:
      - Updates `round.halted ??= `the cache turned this box's token away (HTTP ${reply.statu…`.
      - Returns nothing (`null`).
    - Returns the reply if the reply's status is below 500.
    - Updates the why to ``HTTP ${reply.status}``.
    If `error (error)` occurs:
      - Updates the why to `(error as Error).message`.
- If `!over(round)`, appends ``${method} ${why}`` to the round's failures.
- Returns nothing (`null`).

*Source: [packs.ts:316–342](../../../../../packages/vibestack/src/remote/packs.ts#L316-L342)*

### `publish(round, pool, fresh)`

Packs `fresh` from the pool, one pack per format at a time, and PUTs each: an entry no cache.ts would keep is dropped and counted, one that is gone or too large for a pack is dropped. Returns the published refs, the items still to publish and the count refused.

*Takes `round` (`Round`), `pool` (`string`), and `fresh` (`readonly string[]`); asynchronously returns `Promise<{ refs: Published[]; left: string[]; refused: number; }>`.*

- Sets the refs to an empty list.
- Sets the left to an empty list.
- Sets the open to whether `new Map<EntryFormat, { entries: PackEntry[]; size: number }>()`.
- Sets the refused to 0.
- Sets the close to `async (format: EntryFormat) => { const batch = open.get(format); open.delete(format…`.
- For each `[at, item]` in `fresh.entries()`:
  - When `over(round)`:
    - Appends `...fresh.slice(at)` to the left.
    - Exits the loop.
  - Calls `poolPath(item)` (Where "<slug>/<name>" belongs in a pool, or null. A slug is a worktree-relative spec cache directory with "/" as "~": at most 8 parts of letters, digits and "._@+-", one of them ".spec-cache", none of them "node_modules" or another hidden name (".", "..", ".git", ".cache"). Seeding turns a slug back into a directory, so nothing else may name one.).
  - When the where exists:
    - Sets the bytes to nothing (`undefined`).
    - Tries to updates the bytes to `fs.readFileSync(path.join(pool, where.slug, where.name))`; if that fails, skips to the next iteration.
    - Calls `framed(item, bytes.length)`.
    - When `!(MAGIC.length + size > PACK_BYTES)`:
      - Calls `entryFormat(where.name, bytes)` (The format of an entry file, or null for anything a cache.ts would delete on read: the name is a spec entry's (printable ASCII, at most 255 bytes) and the bytes decompress, to a first line of JSON whose `stage` is the name's prefix and whose `parts` is an object followed by JSON ("keyed"), or to one JSON value ("plain"). A result past 16 MiB is not parsed: it must open and close as an object or an array, and decompressing it whole has already shown it was not cut short.).
      - Awaits `breathe()` (Lets the owner's other work (its client's link, its timers) run between two entries.).
      - When the format is missing:
        - Increments the refused.
        - Skips to the next iteration.
      - If `(open.get(format)?.size ?? 0) + size` exceeds the pack bytes (`PACK_BYTES`), awaits `close(format)`.
      - Sets the batch to `open.get(format) ?? { entries: [], size: MAGIC.length }`.
      - Appends `{ name: item, bytes }` to the batch's entries.
      - Updates `batch.size += size`.
      - Saves the format in the open.
- Walks through each format in the entry formats (`ENTRY_FORMATS`):
  - Awaits `close(format)`.
- Returns `refs`, `left`, and `refused`.

*Source: [packs.ts:349–380](../../../../../packages/vibestack/src/remote/packs.ts#L349-L380)*

### `store(round, entries)`

PUTs `entries` as one pack under the sha256 of its bytes; null when the store did not take it.

*Takes `round` (`Round`) and `entries` (`readonly PackEntry[]`); asynchronously returns `Promise<PackRef | null>`.*

- Calls `pack(entries)` (The archive format: "vspack1", then per entry a u32 name length, the UTF-8 name, a u32 byte length and the bytes.).
- Calls `sha256(bytes)`.
- Awaits `send(round, "PUT", `/${key}`, bytes)`.
- Returns `{ sha256: key, bytes: bytes.length, entries: entries.length, at: new Date().toISOString()…` if the reply's status is 200.
- If the reply exists, appends ``PUT HTTP ${reply.status}`` to the round's failures.
- Returns nothing (`null`).

*Source: [packs.ts:383–389](../../../../../packages/vibestack/src/remote/packs.ts#L383-L389)*

### `fetchPack(round, ref)`

A pack's entries; "gone" when the store has none under that key, "bad" when its bytes are not that key's pack, null when it could not be read now.

*Takes `round` (`Round`) and `ref` (`PackRef`); asynchronously returns `Promise<Fetched | null>`.*

- Awaits `send(round, "GET", `/${ref.sha256}`)`.
- Returns nothing (`null`) if the reply is missing.
- Returns `{ kind: "gone" }` if the reply's status is 404.
- Returns `{ kind: "bad" }` if the reply's status is 413.
- When the reply's status is not 200:
  - Appends ``GET HTTP ${reply.status}`` to the round's failures.
  - Returns nothing (`null`).
- Tries to returns `{ kind: "bad" }` when `sha256(reply.body)` is not the reference's sha256, otherwise returns `{ kind: "entries", entries: unpack(reply.body), bytes: reply.body.length }`; if that fails, returns `{ kind: "bad" }`.

*Source: [packs.ts:394–406](../../../../../packages/vibestack/src/remote/packs.ts#L394-L406)*

### `recall(round, refs, take)`

Reads this box's own packs back, two at a time: hands the entries of each the store still has to `take` in `refs` order, and returns the refs that were read or are gone for good.

*Takes `round` (`Round`), `refs` (`readonly R[]`), and `take` (`(entries: readonly PackEntry[]) => void`); asynchronously returns `Promise<R[]>`.*

- Calls `new Array<Fetched | null>(refs.length).fill(null)`.
- Awaits `each(refs.map((ref, index) => ({ ref, index })), PACKS_AT_ONCE, async ({ ref, index }) …`.
- Sets the settled to an empty list.
- For let i = 0; i < refs.length; i++:
  - Sets the fetched to the entry for the i in results.
  - When the fetched exists:
    - Appends `refs[i]!` to the settled.
    - If the fetched is an entries, calls `take(fetched.entries)`.
- Returns the settled.

*Source: [packs.ts:409–422](../../../../../packages/vibestack/src/remote/packs.ts#L409-L422)*

### `mergeable(published)`

The oldest MERGE_AT of this box's packs in one small size class, once a class holds that many: merged, the slot lists one pack in their place.

*Takes `published` (`readonly R[]`); returns `R[]`.*

- For each `[tier, below]` in `MERGE_BELOW.entries()`:
  - Calls `published.filter((ref) => ref.bytes < below && ref.bytes >= (MERGE_BELOW[tier - 1] ?? 0…`.
  - If the small's length is at least the merge at (`MERGE_AT`), delegates to `small.slice(0, MERGE_AT)`.
- Returns an empty list.

*Source: [packs.ts:425–431](../../../../../packages/vibestack/src/remote/packs.ts#L425-L431)*

### `usedSince(file, since)`

*Takes `file` (`string`) and `since` (`number`); returns `boolean`.*

- Tries to returns whether `fs.statSync(file).mtimeMs` is at least the since; if that fails, returns false.

*Source: [packs.ts:433](../../../../../packages/vibestack/src/remote/packs.ts#L433)*

### `readSlots(round, keys)`

Each slot's packs: [] when the slot does not exist or is not a slot, null when it could not be read.

*Takes `round` (`Round`) and `keys` (`readonly string[]`); asynchronously returns `Promise<(PackRef[] | null)[] | null>`.*

- Awaits `send(round, "POST", "", JSON.stringify({ hashes: keys }))`.
- When the query is missing or the query's status is not 200:
  - If the query exists, appends ``POST HTTP ${query.status}`` to the round's failures.
  - Returns nothing (`null`).
- Sets the found to nothing (`undefined`).
- Tries to updates the found to `JSON.parse(query.body.toString("utf8"))`; if that fails, clears the found.
- When `!isRecord(found)`:
  - Appends "POST answered no JSON object" to the round's failures.
  - Returns nothing (`null`).
- Calls `keys.map(() => [])`.
- Awaits `each(keys.map((key, slot) => ({ key, slot })).filter(({ key }) => isRecord(found[key]))…`.
- Returns the slots.

*Source: [packs.ts:436–451](../../../../../packages/vibestack/src/remote/packs.ts#L436-L451)*

### `list(round, key, listed, mine, retired, now)`

Writes this box's slot as the newest SLOT_REFS of what it holds and `mine`, without `retired`, until a read after the write shows exactly that: a box writing the same slot in the same moment replaces it, and each then writes the union again after a random wait.

*Takes `round` (`Round`), `key` (`string`), `listed` (`readonly PackRef[]`), `mine` (`readonly PackRef[]`), `retired` (`ReadonlySet<string>`), and `now` (`number`).*

- Sets the held to the listed.
- For let write = 0; write < SLOT_WRITES; write++:
  - Calls `union([mine, held.filter((ref) => !retired.has(ref.sha256))], now).slice(-SLOT_REFS)`.
  - Sets the there to `new Set(held.map((ref) => ref.sha256))`.
  - Returns if the packs' length is the held's length and `packs.every((ref) => there.has(ref.sha256))`.
  - If the write exceeds 0, awaits `pause(round, SETTLE_MS * 2 ** write * Math.random())`.
  - Awaits `send(round, "PUT", `/${key}`, Buffer.from(JSON.stringify({ v: 1, packs })))`.
  - When the put's status is not 200:
    - If the put exists, appends ``PUT HTTP ${put.status}`` to the round's failures.
    - Returns.
  - Awaits `pause(round, SETTLE_MS * (0.5 + Math.random()))`.
  - Awaits `send(round, "GET", `/${key}`, undefined, SLOT_BYTES)`.
  - Returns if the read's status is not 200.
  - Updates the held to `parseSlot(read.body)`.
- Appends ``another box kept replacing this box's slot through ${SLOT_…` to the round's failures.

*Source: [packs.ts:458–476](../../../../../packages/vibestack/src/remote/packs.ts#L458-L476)*

### `place(pool, scratch, slug, name, bytes)`

Links `bytes` into <pool>/<slug>/<name> through a scratch file; false when that name is already there.

*Takes `pool` (`string`), `scratch` (`string`), `slug` (`string`), `name` (`string`), and `bytes` (`Uint8Array`); returns `boolean`.*

- Calls `path.join(pool, slug, name)`.
- Returns false if `fs.existsSync(target)`.
- Calls `path.join(scratch, name)`.
- Calls `fs.writeFileSync(staged, bytes)`.
- Tries the following:
  - Calls `fs.mkdirSync(path.dirname(target), { recursive: true })`.
  - Calls `fs.linkSync(staged, target)`.
  - Returns true.
  If `error (error)` occurs:
    - Returns false if `(error as NodeJS.ErrnoException).code` is "EEXIST".
    - Throws `error`.
  Always afterwards: calls `fs.rmSync(staged, { force: true })`.

*Source: [packs.ts:479–494](../../../../../packages/vibestack/src/remote/packs.ts#L479-L494)*

### `mb(bytes)`

*Takes `bytes` (`number`); returns `string`.*

Delegates to `(bytes / 1e6).toFixed(1)`.

*Source: [packs.ts:496](../../../../../packages/vibestack/src/remote/packs.ts#L496)*

### `shareParts(did)`

What rounds with the shared store did, as the parts of one line; [] when they did nothing worth a line.

*Takes `did` (`Pick<Exchanged, "pulled" | "pulledBytes" | "landed" | "push…`); returns `string[]`.*

Delegates to `[ did.pulled > 0 ? `pulled ${did.pulled} pack(s) (${mb(did.pulledBytes)} MB, ${did.land…`.

*Source: [packs.ts:499–507](../../../../../packages/vibestack/src/remote/packs.ts#L499-L507)*

### `exchange(remote, repo, ledger, deadline?)`

One round with the shared store for one repository. Both modes: import the packs this box lacks, of the formats its worktrees read (every format while none is known), into `pool`; an entry for a slug that reads another format is left out. Mode "rw", after that: republish the entries still in use of this box's packs that aged out, publish `fresh` as packs per format without the entries the imported packs already hold, merge this box's small packs once there are eight of a size, and list the result in this box's slot of each format. Mode "r" publishes nothing and returns no `fresh`. A ledger of another box hands over what it settled and nothing it published. Never throws and prints nothing: a refused entry or pack counts as rejected, a failed request leaves its work for the next round, and what went wrong is `trouble`. Past `deadline` (epoch ms) no request starts and those in flight are cut off, so a caller waiting on an exit is held no longer.

*Takes `remote` (`PackRemote`), `repo` (`{ readonly key: string; readonly platformClass: string; rea…`), `ledger` (`Ledger`), and optional `deadline` (`number`); asynchronously returns `Promise<Exchanged>`.*

- Calls `boxId()` (What names this box among the boxes of its machine: boat's id for the sandbox, else the host's name.).
- Calls `slotOf(box)` (The writer slot a box with this id publishes to.).
- Sets the round to `{ remote, deadline: deadline ?? Infinity, failures: [], halted: null }`.
- Calls `Date.now()`.
- Sets the aged to `(ref: PackRef) => now - Date.parse(ref.at) >= KEEP_MS`.
- Calls `Object.fromEntries(Object.entries(ledger.imported).filter(([, at]) => now - Date.parse(…`.
- Sets the settle to `(refs: readonly PackRef[]) => { for (const ref of refs) imported[ref.sha256] = new …`.
- Sets the settled since to `(ref: PackRef) => Date.parse(imported[ref.sha256] ?? "") >= Date.parse(ref.at)`.
- If the ledger's box is not the box, calls `settle(ledger.published)`.
- Calls `oldestFirst(ledger.published.filter((ref) => !settledSince(ref))).filter((ref) => remot…`.
- Sets the fresh to `[...new Set(ledger.fresh)]` when the remote's mode is "rw", otherwise an empty list.
- Sets the retired to whether `new Set<string>()`.
- Sets the pushed to 0.
- Sets the pushed bytes to 0.
- Sets the pulled to 0.
- Sets the pulled bytes to 0.
- Sets the landed to 0.
- Sets the rejected to 0.
- Sets the merged to 0.
- Sets the scratch to nothing (`null`).
- Sets the result to `(): Exchanged => ({ ledger: { box, imported, published, fresh, reads: ledger.reads …`.
- If the now is at least the round's deadline, delegates to `result()`.
- Tries the following:
  - Calls `ENTRY_FORMATS.flatMap((format) => Array.from({ length: SLOTS }, (_, slot) => ({ format,…`.
  - Awaits `readSlots(round, keys.map(({ key }) => key))` (Each slot's packs: [] when the slot does not exist or is not a slot, null when it could not be read.).
  - When the slots exists:
    - Sets the listed in to `(format: EntryFormat) => keys.flatMap((key, at) => (key.format === format ? [slots[…`.
    - Sets the written to `new Set(Object.values(ledger.reads))`.
    - Sets the reading to `ENTRY_FORMATS.filter((format) => written.has(format))` when the written's size exceeds 0, otherwise `ENTRY_FO…`.
    - Sets the mine to `new Set(published.map((ref) => ref.sha256))`.
    - Calls `reading .flatMap((format) => union(listedIn(format).filter((slot) => slot !== null), no…`.
    - Sets the elsewhere to whether `new Set<string>()`.
    - When the wanted is non-empty and `!over(round)`:
      - Calls `fs.mkdirSync(repo.pool, { recursive: true })`.
      - Sets the incoming to `scratch = fs.mkdtempSync(path.join(repo.pool, INCOMING))`.
      - Awaits `each(wanted, PACKS_AT_ONCE, async ({ ref, format }) => { const fetched = await fetchPac…`.
    - When the remote's mode is "rw":
      - Updates the fresh to `fresh.filter((item) => !elsewhere.has(item))`.
      - Calls `published.filter(aged)`.
      - When the old is non-empty and `!over(round)`:
        - Sets the hot to whether `new Set<string>()`.
        - Awaits `recall(round, old, (entries) => { for (const { name } of entries) if (poolPath(name) !=…` (Reads this box's own packs back, two at a time: hands the entries of each the store still has to `take` in `refs` order, and returns the refs that were read or are gone for good.).
        - Updates the fresh to `[...new Set([...fresh, ...hot])]`.
        - Calls `settle(settled)`.
        - Walks through each reference in the settled:
          - Adds its sha256 to the retired.
        - Updates the published to `published.filter((ref) => !settled.includes(ref))`.
      - When the fresh is non-empty:
        - Awaits `publish(round, repo.pool, fresh)` (Packs `fresh` from the pool, one pack per format at a time, and PUTs each: an entry no cache.ts would keep is dropped and counted, one that is gone or too large for a pack is dropped. Returns the published refs, the items still to publish and the count refused.).
        - Updates the published to `oldestFirst([...published, ...done.refs.filter((ref) => !pu…`.
        - Updates the fresh to the done's left.
        - Updates `rejected += done.refused`.
        - Updates the pushed to the done's refs length.
        - Updates the pushed bytes to `done.refs.reduce((sum, ref) => sum + ref.bytes, 0)`.
      - Walks through each format in the entry formats (`ENTRY_FORMATS`):
        - Calls `mergeable(published.filter((ref) => ref.format === format && !aged(ref)))` (The oldest MERGE_AT of this box's packs in one small size class, once a class holds that many: merged, the slot lists one pack in their place.).
        - When the small is non-empty and `!over(round)`:
          - Sets the by name to whether `new Map<string, PackEntry>()`.
          - Awaits `recall(round, small, (entries) => { for (const entry of entries) byName.set(entry.name,…` (Reads this box's own packs back, two at a time: hands the entries of each the store still has to `take` in `refs` order, and returns the refs that were read or are gone for good.).
          - Sets the whole to whether the settled's length is the small's length and the by name's size exceeds `0 ? await store(round, [...byName.…`.
          - When the whole exists or the settled's length is the small's length and the by name's size is 0:
            - Calls `small.filter((ref) => ref.sha256 !== whole?.sha256)`.
            - Calls `settle(gone)`.
            - Walks through each reference in the gone:
              - Adds its sha256 to the retired.
            - Updates the published to `oldestFirst([...published.filter((ref) => !small.includes(r…`.
            - Updates `merged += whole ? gone.length : 0`.
        - Finds the position in the keys whose format matches `format && key.slot === own`.
        - Sets the listed to the entry for the at in slots.
        - If the listed exists, awaits `list(round, keys[at]!.key, listed, published.filter((ref) => ref.format === format).map…` (Writes this box's slot as the newest SLOT_REFS of what it holds and `mine`, without `retired`, until a read after the write shows exactly that: a box writing the same slot in the same moment replaces it, and each then writes the union again after a random wait.).
  If `error (error)` occurs:
    - Appends `(error as Error).message` to the round's failures.
  Always afterwards: if the scratch exists, calls `fs.rmSync(scratch, { recursive: true, force: true })`.
- Delegates to `result()`.

*Source: [packs.ts:520–634](../../../../../packages/vibestack/src/remote/packs.ts#L520-L634)*
