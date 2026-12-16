# packs.ts

*Source: [packages/vibestack/src/remote/packs.ts](../../../../../packages/vibestack/src/remote/packs.ts) · TypeScript · rev `b011e240e9fc`*

## Data Shapes & Contracts

### `PackRemote` *(Data Shape)* · [packs.ts:13](../../../../../packages/vibestack/src/remote/packs.ts#L13)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **apiUrl** | text | required, read-only |
| **token** | text | required, read-only |
| **mode** | "rw" or "r" | required, read-only |
| **slug** | text | optional, read-only |

### `PackRef` *(Data Shape)* · [packs.ts:15](../../../../../packages/vibestack/src/remote/packs.ts#L15)

A published pack: its key, size, entry count and when it was published.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **sha256** | text | required, read-only |
| **bytes** | number | required, read-only |
| **entries** | number | required, read-only |
| **at** | text | required, read-only |

### `Published` *(Data Shape)* · [packs.ts:24](../../../../../packages/vibestack/src/remote/packs.ts#L24)

A pack this box published, and the format of every entry in it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **format** | `EntryFormat` | required, read-only |

### `Ledger` *(Data Shape)* · [packs.ts:32–38](../../../../../packages/vibestack/src/remote/packs.ts#L32-L38)

Per repo, per box: the box it belongs to, packs settled (sha256 -> when: imported, refused, gone, or this box's own once merged or aged out), packs this box published, "<slug>/<name>" entries not yet published, and per slug the format its worktrees last wrote. A published pack settled after its `at` is no longer this box's, and a ledger of another `box` (the image this box was made from) owns none. exchange() returns the whole of `box`, `imported` and `published`: a caller stores them as returned and merges only `fresh`; `reads` is the caller's.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **box** | text | required, read-only |
| **imported** | `Readonly<Record<string, string>>` | required, read-only |
| **published** | list of `Published` | required, read-only |
| **fresh** | list of text | required, read-only |
| **reads** | `Readonly<Record<string, EntryFormat>>` | required, read-only |

### `PackEntry` *(Data Shape)* · [packs.ts:41](../../../../../packages/vibestack/src/remote/packs.ts#L41)

One file in a pack: `name` is "<slug>/<entry name>".

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **bytes** | `Uint8Array` | required, read-only |

### `BoxCache` *(Data Shape)* · [packs.ts:43](../../../../../packages/vibestack/src/remote/packs.ts#L43)

The machine's cache credentials as a box holds them: the box token when the machine has one, else its write token.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **apiUrl** | text | required, read-only |
| **token** | text | required, read-only |
| **role** | "box" or "write" | required, read-only |

### `Exchanged` *(Data Shape)* · [packs.ts:45–61](../../../../../packages/vibestack/src/remote/packs.ts#L45-L61)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ledger** | `Ledger` | required, read-only |
| **pulled** | number | required, read-only |
| **pulledBytes** | number | required, read-only |
| **pushed** | number | required, read-only |
| **pushedBytes** | number | required, read-only |
| **rejected** | number | required, read-only |
| **landed** | number | required, read-only |
| **merged** | number | required, read-only |
| **trouble** | text or none | required, read-only |

### `Round` *(Data Shape)* · [packs.ts:267–272](../../../../../packages/vibestack/src/remote/packs.ts#L267-L272)

One exchange's requests: none starts once `halted` says why (the deadline passed, or the worker turned the token away).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **remote** | `PackRemote` | required, read-only |
| **deadline** | number | required, read-only |
| **failures** | list of text | required, read-only |
| **halted** | text or none | required |

### `Reply` *(Data Shape)* · [packs.ts:274](../../../../../packages/vibestack/src/remote/packs.ts#L274)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **status** | number | required, read-only |
| **body** | `Buffer` | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`EntryFormat`** | type | How a spec entry file holds its result, by the cache.ts that wrote it: "keyed" is a line of JSON saying how it was keyed and then the JSON of the result; "plain" is the JSON of the result alone, which older checkouts still write. A reader of one deletes an entry of the other, so they are never mixed in a pack or a slot. ("keyed" or "plain") | [packs.ts:21](../../../../../packages/vibestack/src/remote/packs.ts#L21) |
| **`Fetched`** | type | `{ readonly kind: "entries"; readonly entries: PackEntry[]; readonly bytes: number } \| { readonly kind: "gone" \| "bad" }` | [packs.ts:391](../../../../../packages/vibestack/src/remote/packs.ts#L391) |

## Behavior

### `ENTRY_FORMATS`

*Returns list of `EntryFormat`.*

Sets the entry formats (`ENTRY_FORMATS`) to `["keyed", "plain"]`.

*Source: [packs.ts:22](../../../../../packages/vibestack/src/remote/packs.ts#L22)*

### `emptyLedger`

| Key | Value |
| :--- | :--- |
| `box` | "" |
| `imported` | {} |
| `published` | [] |
| `fresh` | [] |
| `reads` | {} |

*Source: [packs.ts:39](../../../../../packages/vibestack/src/remote/packs.ts#L39)*

### `MAGIC`

Calls `Buffer.from("vspack1")`.

*Source: [packs.ts:63](../../../../../packages/vibestack/src/remote/packs.ts#L63)*

### `sha256(value)`

*Takes `value` (text or `Uint8Array`).*

Delegates to `createHash("sha256").update(value).digest("hex")`.

*Source: [packs.ts:95](../../../../../packages/vibestack/src/remote/packs.ts#L95)*

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [packs.ts:96](../../../../../packages/vibestack/src/remote/packs.ts#L96)*

### `sleep(ms)`

*Takes `ms` (number); asynchronously returns any value.*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [packs.ts:97](../../../../../packages/vibestack/src/remote/packs.ts#L97)*

### `breathe()`

Lets the owner's other work (its client's link, its timers) run between two entries.

*Asynchronously returns any value.*

Returns `new Promise((resolve) => setImmediate(resolve))`.

*Source: [packs.ts:99](../../../../../packages/vibestack/src/remote/packs.ts#L99)*

### `u32(value)`

*Takes `value` (number).*

Calls `Buffer.alloc(4)`, calls `out.writeUInt32BE(value)`, and returns the out.

*Source: [packs.ts:100](../../../../../packages/vibestack/src/remote/packs.ts#L100)*

### `framed(name, bytes)`

*Takes `name` (text) and `bytes` (number).*

Returns `8 + Buffer.byteLength(name) + bytes`.

*Source: [packs.ts:101](../../../../../packages/vibestack/src/remote/packs.ts#L101)*

### `endpoint(apiUrl, target, slug?)`

*Takes `apiUrl` (text), `target` (text), and optional `slug` (text); returns text.*

Returns ``${apiUrl.replace(/\/+$/, "")}/v8/artifacts${target}?slug=${encodeURIComponent(slug)}``.

*Source: [packs.ts:102](../../../../../packages/vibestack/src/remote/packs.ts#L102)*

### `pack(entries)`

The archive format: "vspack1", then per entry a u32 name length, the UTF-8 name, a u32 byte length and the bytes.

*Takes `entries` (list of `PackEntry`); returns `Buffer`.*

Delegates to `Buffer.concat([MAGIC, ...entries.flatMap(({ name, bytes }) => { const encoded = Buffer.…`.

*Source: [packs.ts:105–110](../../../../../packages/vibestack/src/remote/packs.ts#L105-L110)*

### `unpack(bytes)`

The entries of a pack, in order; throws on anything that is not exactly a pack.

*Takes `bytes` (`Uint8Array`); returns list of `PackEntry`.*

```mermaid
flowchart TD
    s1(["unpack"])
    s2["Buffer.from(bytes.buffer, bytes.byteOffset, b…"]
    s1 --> s2
    s3{"!buffer.subarray(0, MAGIC.length).equals(MA…?"}
    s2 --> s3
    s4["Fail: an error (not a pack)"]
    s3 -- "Yes" --> s4
    s5["Set decoder"]
    s3 --> s5
    s6["Set at"]
    s5 --> s6
    s7["Set field(length)"]
    s6 --> s7
    s8["Set entries"]
    s7 --> s8
    s9["For at buffer.length"]
    s8 --> s9
    s10(["Return entries"])
    s9 --> s10
```

- Calls `Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)`.
- Throws an error ("not a pack") if `!buffer.subarray(0, MAGIC.length).equals(MAGIC)`.
- Sets the decoder to `new TextDecoder("utf-8", { fatal: true })`.
- Sets the at to the magic's length.
- Helper **`field(length)`:**
  - Throws an error ("truncated pack") if `at + length` exceeds the buffer's length.
  - Updates `at += length`.
  - Delegates to `buffer.subarray(at - length, at)`.
- Sets the entries to an empty list.
- While the at is below the buffer's length:
  - Calls `decoder.decode(field(field(4).readUInt32BE()))`.
  - Appends `{ name, bytes: field(field(4).readUInt32BE()) }` to the entries.
- Returns the entries.

*Source: [packs.ts:113–129](../../../../../packages/vibestack/src/remote/packs.ts#L113-L129)*

### `isAsciiSpace(byte)`

*Takes `byte` (number); returns yes/no flag.*

Returns whether the byte is `0x20` or the byte is `0x09` or the byte is `0x0a` or the byte is `0x0d`.

*Source: [packs.ts:131](../../../../../packages/vibestack/src/remote/packs.ts#L131)*

### `isJson(text)`

*Takes `text` (`Buffer`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isJson"])
    s2{"the text's length is at most the parsed tex…?"}
    s1 --> s2
    s3["Parses text.toString(utf8) as JSON"]
    s2 -- "Yes" --> s3
    s4["Set start"]
    s2 --> s4
    s5["Set end"]
    s4 --> s5
    s6["For start = end && isAsciiSpace(text[start]!)"]
    s5 --> s6
    s7["For end = start && isAsciiSpace(text[end]!)"]
    s6 --> s7
    s8{"the start is at least the end?"}
    s7 --> s8
    s9["Return false"]
    s8 -- "Yes" --> s9
    s10["Set first"]
    s8 --> s10
    s11["Set last"]
    s10 --> s11
    s12(["Return (first === 123 && last === 125) // …"])
    s11 --> s12
```

- When the text's length is at most the parsed text (`PARSED_TEXT`):
  - Parses `text.toString("utf8")` as JSON.
  - Returns true.
- Sets the start to 0.
- Sets the end to `text.length - 1`.
- While the start is at most the end and `text[start]!` is an ascii space:
  - Increments the start.
- While the end is at least the start and `text[end]!` is an ascii space:
  - Decrements the end.
- Returns false if the start is at least the end.
- Sets the first to the entry for the start in text.
- Sets the last to the entry for the end in text.
- Returns whether the first is 123 and the last is 125 or the first is 91 and the last is 93.

*Source: [packs.ts:133–142](../../../../../packages/vibestack/src/remote/packs.ts#L133-L142)*

### `isWhy(line, stage)`

*Takes `line` (`Buffer`) and `stage` (text); returns yes/no flag.*

- Returns false if the line's length exceeds the why text (`WHY_TEXT`).
- Tries the following:
  - Parses `line.toString("utf8")` as JSON.
  - Returns whether the why is a record and the why's stage is the stage and the why's parts is a record.
  On failure:
    - Returns false.

*Source: [packs.ts:144–152](../../../../../packages/vibestack/src/remote/packs.ts#L144-L152)*

### `entryFormat(name, bytes)`

The format of an entry file, or null for anything a cache.ts would delete on read: the name is a spec entry's (printable ASCII, at most 255 bytes) and the bytes decompress, to a first line of JSON whose `stage` is the name's prefix and whose `parts` is an object followed by JSON ("keyed"), or to one JSON value ("plain"). A result past 16 MiB is not parsed: it must open and close as an object or an array, and decompressing it whole has already shown it was not cut short.

*Takes `name` (text) and `bytes` (`Uint8Array`); returns `EntryFormat` or none.*

```mermaid
flowchart TD
    s1(["entryFormat"])
    s2["Set match"]
    s1 --> s2
    s3{"the match is missing?"}
    s2 --> s3
    s4["Return null"]
    s3 -- "Yes" --> s4
    s5["Protected scope + error handlers"]
    s3 --> s5
```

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

*Takes `name` (text), `bytes` (`Uint8Array`), and `format` (`EntryFormat`); returns yes/no flag.*

Returns whether `entryFormat(name, bytes)` is the format.

*Source: [packs.ts:175](../../../../../packages/vibestack/src/remote/packs.ts#L175)*

### `platformClass(node)`

Boxes share spec results only within one class: OS release, CPU architecture and the exact Node version the commands run under (`node`, with or without a leading "v"), which is not the box agent's own.

*Takes `node` (text); returns text.*

- Sets the release to `["/etc/os-release", "/usr/lib/os-release"].map((file) => { try { return fs.readFile…`.
- Helper **`field(key)`** — Returns release.match(new RegExp(`^${key}=["']?([^"'\\n]*)`, "m"))?.[1] ?? ".
- Delegates to `sha256(["vs-platform-v1", field("ID"), field("VERSION_ID"), process.arch, node.replace(…`.

*Source: [packs.ts:181–185](../../../../../packages/vibestack/src/remote/packs.ts#L181-L185)*

### `boxId()`

What names this box among the boxes of its machine: boat's id for the sandbox, else the host's name.

*Returns text.*

Returns whether `process.env.BOAT_ID` or `os.hostname()`.

*Source: [packs.ts:188](../../../../../packages/vibestack/src/remote/packs.ts#L188)*

### `slotOf(id)`

The writer slot a box with this id publishes to.

*Takes `id` (text); returns number.*

Returns `createHash("sha256").update(id).digest().readUInt32BE(0) % SLOTS`.

*Source: [packs.ts:191](../../../../../packages/vibestack/src/remote/packs.ts#L191)*

### `slotKey(repoKey, platform, format, slot)`

The remote key of one writer slot's index: the packs of one entry format.

*Takes `repoKey` (text), `platform` (text), `format` (`EntryFormat`), and `slot` (number); returns text.*

Delegates to `sha256(`vs-spec-slot-v2\0${repoKey}\0${platform}\0${format}\0${slot}`)`.

*Source: [packs.ts:194–195](../../../../../packages/vibestack/src/remote/packs.ts#L194-L195)*

### `specPathPart(part)`

Whether a directory name may lie on the way to a spec cache directory: never node_modules, and nothing hidden but `.spec-cache` itself.

*Takes `part` (text); returns yes/no flag.*

Returns whether the part is the spec cache (`SPEC_CACHE`) or the part is not "node_modules" and the part does not start with ".".

*Source: [packs.ts:198](../../../../../packages/vibestack/src/remote/packs.ts#L198)*

### `poolPath(item)`

Where "<slug>/<name>" belongs in a pool, or null. A slug is a worktree-relative spec cache directory with "/" as "~": at most 8 parts of letters, digits and "._@+-", one of them ".spec-cache", none of them "node_modules" or another hidden name (".", "..", ".git", ".cache"). Seeding turns a slug back into a directory, so nothing else may name one.

*Takes `item` (text); returns `{ slug: string; name: string; }` or none.*

Splits `item` on "/", returns nothing (`null`) if the slug is missing or the name is missing or the extra is present or the slug's length exceeds the slug bytes (`SLUG_BYTES`) or the name's length exceeds the name bytes (`NAME_BYTES`) or `!ENTRY_FILE.test…`, splits `slug` on "~", and returns `parts.length <= SLUG_PARTS && parts.includes(SPEC_CACHE) && parts.every((part) => SLUG_PA…`.

*Source: [packs.ts:205–210](../../../../../packages/vibestack/src/remote/packs.ts#L205-L210)*

### `boxCache(home)`

What a box's copy of turbo-cache.json grants: its box token when it has one, never the write token beside it.

*Takes `home` (text); returns `BoxCache` or none.*

```mermaid
flowchart TD
    s1(["boxCache"])
    s2["Set cache"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4{"the cache is not a record or the cache's AP…?"}
    s3 --> s4
    s5["Return null"]
    s4 -- "Yes" --> s5
    s6{"the cache's box token is a string?"}
    s4 --> s6
    s7["Return { apiUrl: cache.apiUrl, token: cache…"]
    s6 -- "Yes" --> s7
    s8(["Return typeof cache.writeToken === string …"])
    s6 --> s8
```

- Sets the cache to nothing (`undefined`).
- Tries to updates the cache to `JSON.parse(fs.readFileSync(path.join(home, ".config", "vibe…`; if that fails, returns nothing (`null`).
- Returns nothing (`null`) if the cache is not a record or the cache's API URL is not a string.
- Returns an object containing `apiUrl`, `token`, and `role` when the cache's box token is a string, otherwise returns whether `typeof cache.writeToken` is `"string" ? { apiUrl: cache.apiUrl, token: cache.writeToken, r…`.

*Source: [packs.ts:213–219](../../../../../packages/vibestack/src/remote/packs.ts#L213-L219)*

### `refused(cache)`

Whether the cache worker turns this token away: true only when /v8/artifacts/status answers 401 or 403, so a worker that cannot be reached refuses nothing.

*Takes `cache` (`Pick<PackRemote, "apiUrl"` or `"token">`); asynchronously returns yes/no flag.*

- Tries the following:
  - Awaits `fetch(endpoint(cache.apiUrl, "/status"), { signal: AbortSignal.timeout(PROBE_MS), heade…`.
  - Awaits `response.body?.cancel()`.
  - Returns whether the response's status is 401 or the response's status is 403.
  On failure:
    - Returns false.

*Source: [packs.ts:222–230](../../../../../packages/vibestack/src/remote/packs.ts#L222-L230)*

### `isPackRef(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is a record and the value's sha256 is a string and `SHA256.test(value.sha256)` and `Numbe…`.

*Source: [packs.ts:232–237](../../../../../packages/vibestack/src/remote/packs.ts#L232-L237)*

### `oldestFirst(refs)`

*Takes `refs` (list of `R`); returns list of `R`.*

Sorts `[...refs]`.

*Source: [packs.ts:239](../../../../../packages/vibestack/src/remote/packs.ts#L239)*

### `parseSlot(body)`

A slot's packs, the newest SLOT_REFS of them; [] for a body that is not a slot.

*Takes `body` (`Buffer`); returns list of `PackRef`.*

- Tries the following:
  - Parses `body.toString("utf8")` as JSON.
  - Returns whether the slot is a record and the slot's v is 1 and `Array.isArray(slot.packs) ? oldestFirst(slot.packs.filt…`.
  On failure:
    - Returns an empty list.

*Source: [packs.ts:242–250](../../../../../packages/vibestack/src/remote/packs.ts#L242-L250)*

### `union(lists, now)`

Every listed pack once, younger than KEEP_MS, oldest first.

*Takes `lists` (list of `(readonly PackRef[])`) and `now` (number); returns list of `PackRef`.*

- Sets the by key to `new Map<string, PackRef>()`.
- Walks through each reference in `lists.flat()`:
  - If the by key does not contain its sha256 and the now minus `Date.parse(ref.at)` is below the keep milliseconds (`KEEP_MS`), saves its sha256 in the by key.
- Delegates to `oldestFirst([...byKey.values()])`.

*Source: [packs.ts:253–257](../../../../../packages/vibestack/src/remote/packs.ts#L253-L257)*

### `each(items, width, work)`

*Takes `items` (list of `T`), `width` (number), and `work` (function returning async completion).*

Sets the next to 0, then runs `Array.from({ length: Math.min(width, items.length) }, async…` concurrently.

*Source: [packs.ts:259–264](../../../../../packages/vibestack/src/remote/packs.ts#L259-L264)*

### `over(round)`

*Takes `round` (`Round`); returns yes/no flag.*

If the current time is at least the round's deadline, updates `round.halted ??= "stopped at its deadline, the next round goes on"`, then returns whether the round's halted is set.

*Source: [packs.ts:276–279](../../../../../packages/vibestack/src/remote/packs.ts#L276-L279)*

### `pause(round, ms)`

*Takes `round` (`Round`) and `ms` (number); asynchronously returns any value.*

Delegates to `sleep(Math.max(0, Math.min(ms, round.deadline - Date.now())))`.

*Source: [packs.ts:280](../../../../../packages/vibestack/src/remote/packs.ts#L280)*

### `readBoundedBody(response, limit)`

One Turbo v8 request, retried on a 5xx or a network failure and cut off at the round's deadline. Null when it did not happen (every try failed, or the round is halted); status 413 for an answer longer than `limit`.

*Takes `response` (`Response`) and `limit` (number); asynchronously returns any value.*

```mermaid
flowchart TD
    s1(["readBoundedBody"])
    s2["Number(response.headers.get(content-length) ?…"]
    s1 --> s2
    s3{"the declared is a valid number exceeding th…?"}
    s2 --> s3
    s4["response.body?.cancel()"]
    s3 -- "Yes" --> s4
    s5{"the response's body is missing?"}
    s3 --> s5
    s6["Buffer.from(await response.arrayBuffer())"]
    s5 -- "Yes" --> s6
    s7["response.body.getReader()"]
    s5 --> s7
    s8["Set chunks"]
    s7 --> s8
    s9["Set total"]
    s8 --> s9
    s10["Guaranteed cleanup block"]
    s9 --> s10
```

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

*Takes `round` (`Round`), `method` ("GET", "PUT", or "POST"), `target` (text), optional `body` (`Uint8Array` or text), and optional `limit` (number); asynchronously returns `Reply` or none.*

```mermaid
flowchart TD
    s1(["send"])
    s2["Set why"]
    s1 --> s2
    s3["For let attempt = 0; attempt TRIES; attempt++"]
    s2 --> s3
    s4{"!over(round)?"}
    s3 --> s4
    s5["Appends ${method} ${why} to round.failures"]
    s4 -- "Yes" --> s5
    s6(["Return null"])
    s4 --> s6
```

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

*Takes `round` (`Round`), `pool` (text), and `fresh` (list of text); asynchronously returns `{ refs: Published[]; left: string[]; refused: number; }`.*

```mermaid
flowchart TD
    s1(["publish"])
    s2["Set refs"]
    s1 --> s2
    s3["Set left"]
    s2 --> s3
    s4["Set open"]
    s3 --> s4
    s5["Set refused"]
    s4 --> s5
    s6["Set close(format)"]
    s5 --> s6
    s7["For each [at, item] in fresh.entries()"]
    s6 --> s7
    s8["For each format in ENTRY_FORMATS"]
    s7 --> s8
    s9(["Return { refs, left, refused }"])
    s8 --> s9
```

- Sets the refs to an empty list.
- Sets the left to an empty list.
- Sets the open to `new Map<EntryFormat, { entries: PackEntry[]; size: number }>()`.
- Sets the refused to 0.
- Helper **`close(format)`:**
  - Looks up the format in the open.
  - Removes the format from the open.
  - Returns if the batch is missing.
  - Sets the reference to nothing (`null`) when `over(round)`, otherwise `await store(round, batch.entries)`.
  - When the reference exists:
    - Appends `{ ...ref, format }` to the refs.
  - Otherwise:
    - Appends `...batch.entries.map(({ name }) => name)` to the left.
- Walks through each entry (`at` and `item`) in `fresh.entries()`:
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
      - Sets the batch to `open.get(format)` (falling back to `{ entries: [], size: MAGIC.length }`).
      - Appends `{ name: item, bytes }` to the batch's entries.
      - Updates `batch.size += size`.
      - Saves the format in the open.
- Walks through each format in the entry formats (`ENTRY_FORMATS`):
  - Awaits `close(format)`.
- Returns `refs`, `left`, and `refused`.

*Source: [packs.ts:349–380](../../../../../packages/vibestack/src/remote/packs.ts#L349-L380)*

### `store(round, entries)`

PUTs `entries` as one pack under the sha256 of its bytes; null when the store did not take it.

*Takes `round` (`Round`) and `entries` (list of `PackEntry`); asynchronously returns `PackRef` or none.*

- Calls `pack(entries)` (The archive format: "vspack1", then per entry a u32 name length, the UTF-8 name, a u32 byte length and the bytes.).
- Calls `sha256(bytes)`.
- Awaits `send(round, "PUT", `/${key}`, bytes)`.
- Returns an object containing `sha256`, `bytes`, `entries`, and `at` if the reply's status is 200.
- If the reply exists, appends ``PUT HTTP ${reply.status}`` to the round's failures.
- Returns nothing (`null`).

*Source: [packs.ts:383–389](../../../../../packages/vibestack/src/remote/packs.ts#L383-L389)*

### `fetchPack(round, ref)`

A pack's entries; "gone" when the store has none under that key, "bad" when its bytes are not that key's pack, null when it could not be read now.

*Takes `round` (`Round`) and `ref` (`PackRef`); asynchronously returns `Fetched` or none.*

```mermaid
flowchart TD
    s1(["fetchPack"])
    s2["send(round, GET, /${ref.sha256})"]
    s1 --> s2
    s3{"the reply is missing?"}
    s2 --> s3
    s4["Return null"]
    s3 -- "Yes" --> s4
    s5{"the reply's status is 404?"}
    s3 --> s5
    s6["Return { kind: gone }"]
    s5 -- "Yes" --> s6
    s7{"the reply's status is 413?"}
    s5 --> s7
    s8["Return { kind: bad }"]
    s7 -- "Yes" --> s8
    s9{"the reply's status is not 200?"}
    s7 --> s9
    s10["Appends GET HTTP ${reply.status} to round.f…"]
    s9 -- "Yes" --> s10
    s11["Protected scope + error handlers"]
    s9 --> s11
```

- Awaits `send(round, "GET", `/${ref.sha256}`)`.
- Returns nothing (`null`) if the reply is missing.
- Returns a `"gone"` record if the reply's status is 404.
- Returns a `"bad"` record if the reply's status is 413.
- When the reply's status is not 200:
  - Appends ``GET HTTP ${reply.status}`` to the round's failures.
  - Returns nothing (`null`).
- Tries to returns a `"bad"` record when `sha256(reply.body)` is not the reference's sha256, otherwise returns a `"entries"` record with `entries` and `bytes`; if that fails, returns a `"bad"` record.

*Source: [packs.ts:394–406](../../../../../packages/vibestack/src/remote/packs.ts#L394-L406)*

### `recall(round, refs, take)`

Reads this box's own packs back, two at a time: hands the entries of each the store still has to `take` in `refs` order, and returns the refs that were read or are gone for good.

*Takes `round` (`Round`), `refs` (list of `R`), and `take` (function returning nothing); asynchronously returns list of `R`.*

```mermaid
flowchart TD
    s1(["recall"])
    s2["new ArrayFetched / null(refs.length).fill(nul…"]
    s1 --> s2
    s3["each(refs.map((ref, index) = ({ ref, index })…"]
    s2 --> s3
    s4["Set settled"]
    s3 --> s4
    s5["For let i = 0; i refs.length; i++"]
    s4 --> s5
    s6(["Return settled"])
    s5 --> s6
```

- Calls `new Array<Fetched | null>(refs.length).fill(null)`.
- Awaits `each(refs.map((ref, index) => ({ ref, index })), PACKS_AT_ONCE, async ({ ref, index }) …`.
- Sets the settled to an empty list.
- For let i = 0; i < refs.length; i++:
  - Sets the fetched to the entry for `i` in results.
  - When the fetched exists:
    - Appends `refs[i]!` to the settled.
    - If the fetched is an entries, calls `take(fetched.entries)`.
- Returns the settled.

*Source: [packs.ts:409–422](../../../../../packages/vibestack/src/remote/packs.ts#L409-L422)*

### `mergeable(published)`

The oldest MERGE_AT of this box's packs in one small size class, once a class holds that many: merged, the slot lists one pack in their place.

*Takes `published` (list of `R`); returns list of `R`.*

- Walks through each entry (`tier` and `below`) in `MERGE_BELOW.entries()`:
  - Filters the published to items where its bytes is below the below and its bytes is at least `(MERGE_BELOW[tie…`.
  - If the small's length is at least the merge at (`MERGE_AT`), delegates to `small.slice(0, MERGE_AT)`.
- Returns an empty list.

*Source: [packs.ts:425–431](../../../../../packages/vibestack/src/remote/packs.ts#L425-L431)*

### `usedSince(file, since)`

*Takes `file` (text) and `since` (number); returns yes/no flag.*

- Tries to returns whether `fs.statSync(file).mtimeMs` is at least the since; if that fails, returns false.

*Source: [packs.ts:433](../../../../../packages/vibestack/src/remote/packs.ts#L433)*

### `readSlots(round, keys)`

Each slot's packs: [] when the slot does not exist or is not a slot, null when it could not be read.

*Takes `round` (`Round`) and `keys` (list of text); asynchronously returns `(PackRef[] | null)[]` or none.*

```mermaid
flowchart TD
    s1(["readSlots"])
    s2["send(round, POST, , JSON.stringify({ hashes: …"]
    s1 --> s2
    s3{"the query is missing or the query's status …?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5["Set found"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7{"the found is not a record?"}
    s6 --> s7
    s8["Appends POST answered no JSON object to rou…"]
    s7 -- "Yes" --> s8
    s9["Maps each item of keys (() = [])"]
    s7 --> s9
    s10["each(keys.map((key, slot) = ({ key, slot })).…"]
    s9 --> s10
    s11(["Return slots"])
    s10 --> s11
```

- Awaits `send(round, "POST", "", JSON.stringify({ hashes: keys }))`.
- When the query is missing or the query's status is not 200:
  - If the query exists, appends ``POST HTTP ${query.status}`` to the round's failures.
  - Returns nothing (`null`).
- Sets the found to nothing (`undefined`).
- Tries to updates the found to `JSON.parse(query.body.toString("utf8"))`; if that fails, clears the found.
- When the found is not a record:
  - Appends "POST answered no JSON object" to the round's failures.
  - Returns nothing (`null`).
- Transforms each item of the keys.
- Awaits `each(keys.map((key, slot) => ({ key, slot })).filter(({ key }) => isRecord(found[key]))…`.
- Returns the slots.

*Source: [packs.ts:436–451](../../../../../packages/vibestack/src/remote/packs.ts#L436-L451)*

### `list(round, key, listed, mine, retired, now)`

Writes this box's slot as the newest SLOT_REFS of what it holds and `mine`, without `retired`, until a read after the write shows exactly that: a box writing the same slot in the same moment replaces it, and each then writes the union again after a random wait.

*Takes `round` (`Round`), `key` (text), `listed` (list of `PackRef`), `mine` (list of `PackRef`), `retired` (set of text), and `now` (number).*

```mermaid
flowchart TD
    s1(["list"])
    s2["Set held"]
    s1 --> s2
    s3["For let write = 0; write SLOT_WRITES; write++"]
    s2 --> s3
    s4["Appends another box kept replacing this box's…"]
    s3 --> s4
```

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

*Takes `pool` (text), `scratch` (text), `slug` (text), `name` (text), and `bytes` (`Uint8Array`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["place"])
    s2["Builds path from pool / slug / name"]
    s1 --> s2
    s3{"fs.existsSync(target)?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5["Builds path from scratch / name"]
    s3 --> s5
    s6["Writes file staged"]
    s5 --> s6
    s7["Protected scope + error handlers"]
    s6 --> s7
```

- Builds a temporary path alongside the destination.
- Returns false if `fs.existsSync(target)`.
- Builds a temporary path alongside the destination.
- Writes file `staged`.
- Tries the following:
  - Creates directory `path.dirname(target)`.
  - Calls `fs.linkSync(staged, target)`.
  - Returns true.
  If `error (error)` occurs:
    - Returns false if `(error as NodeJS.ErrnoException).code` is "EEXIST".
    - Throws `error`.
  Always afterwards: calls `fs.rmSync(staged, { force: true })`.

*Source: [packs.ts:479–494](../../../../../packages/vibestack/src/remote/packs.ts#L479-L494)*

### `mb(bytes)`

*Takes `bytes` (number); returns text.*

Delegates to `(bytes / 1e6).toFixed(1)`.

*Source: [packs.ts:496](../../../../../packages/vibestack/src/remote/packs.ts#L496)*

### `shareParts(did)`

What rounds with the shared store did, as the parts of one line; [] when they did nothing worth a line.

*Takes `did` (`Pick<Exchanged, "pulled" | "pulledBytes" | "landed" | "push…`); returns list of text.*

Filters `[
    did.pulled > 0 ? `pulled ${did.pulled} pack(s) (${mb(did.pulledBytes)} MB, ${did.landed} new results)` : "",
    did.pushed > 0 ? `pushed ${did.pushed} pack(s) (${mb(did.pushedBytes)} MB)` : "",
    did.merged > 0 ? `merged ${did.merged} small packs into one` : "",
    did.rejected > 0 ? `${did.rejected} rejected` : "",
    did.trouble ?? "",
  ]` (Boolean).

*Source: [packs.ts:499–507](../../../../../packages/vibestack/src/remote/packs.ts#L499-L507)*

### `exchange(remote, repo, ledger, deadline?)`

One round with the shared store for one repository. Both modes: import the packs this box lacks, of the formats its worktrees read (every format while none is known), into `pool`; an entry for a slug that reads another format is left out. Mode "rw", after that: republish the entries still in use of this box's packs that aged out, publish `fresh` as packs per format without the entries the imported packs already hold, merge this box's small packs once there are eight of a size, and list the result in this box's slot of each format. Mode "r" publishes nothing and returns no `fresh`. A ledger of another box hands over what it settled and nothing it published. Never throws and prints nothing: a refused entry or pack counts as rejected, a failed request leaves its work for the next round, and what went wrong is `trouble`. Past `deadline` (epoch ms) no request starts and those in flight are cut off, so a caller waiting on an exit is held no longer.

*Takes `remote` (`PackRemote`), `repo` (`{ readonly key: string; readonly platformClass: string; rea…`), `ledger` (`Ledger`), and optional `deadline` (number); asynchronously returns `Exchanged`.*

- Calls `boxId()` (What names this box among the boxes of its machine: boat's id for the sandbox, else the host's name.).
- Calls `slotOf(box)` (The writer slot a box with this id publishes to.).
- Sets the round to an object containing `remote`, `failures`, and `halted`.
- Calls `Date.now()`.
- Helper **`aged(ref)`** — Returns whether the now minus `Date.parse(ref.at)` is at least the keep milliseconds (`KEEP_MS`).
- Calls `Object.fromEntries(Object.entries(ledger.imported).filter(([, at]) => now - Date.parse(…`.
- Helper **`settle(refs)`:**
  - Walks through each reference in the refs:
    - Updates `imported[ref.sha256] = new Date().toISOString()`.
- Helper **`settledSince(ref)`** — Returns whether `Date.parse(imported[ref.sha256] ?? "")` is at least `Date.parse(ref.at)`.
- If the ledger's box is not the box, calls `settle(ledger.published)`.
- Filters `oldestFirst(ledger.published.filter((ref) => !settledSince(ref)))` to items where the remote's mode is "rw" or `!aged(ref)`.
- Sets the fresh to `[...new Set(ledger.fresh)]` when the remote's mode is "rw", otherwise an empty list.
- Sets the retired to `new Set<string>()`.
- Sets the pushed to 0.
- Sets the pushed bytes to 0.
- Sets the pulled to 0.
- Sets the pulled bytes to 0.
- Sets the landed to 0.
- Sets the rejected to 0.
- Sets the merged to 0.
- Sets the scratch to nothing (`null`).
- Helper **`result()`** — Returns an object containing `ledger`, `box`, `published`, `reads`, and `pulled`.
- If the now is at least the round's deadline, delegates to `result()`.
- Tries the following:
  - Calls `ENTRY_FORMATS.flatMap((format) => Array.from({ length: SLOTS }, (_, slot) => ({ format,…`.
  - Awaits `readSlots(round, keys.map(({ key }) => key))` (Each slot's packs: [] when the slot does not exist or is not a slot, null when it could not be read.).
  - When the slots exists:
    - Helper **`listedIn(format)`** — Delegates to `keys.flatMap((key, at) => (key.format === format ? [slots[at]!] : []))`.
    - Sets the written to `new Set(Object.values(ledger.reads))`.
    - Sets the reading to `ENTRY_FORMATS.filter((format) => written.has(format))` when the written's size exceeds 0, otherwise `ENTRY_FO…`.
    - Sets the mine to `new Set(published.map((ref) => ref.sha256))`.
    - Sorts `reading
        .flatMap((format) => union(listedIn(format).filter((slot) => slot !== null), now).map((ref) => ({ ref, format })))
        .filter(({ ref }) => !mine.has(ref.sha256) && !(ref.sha256 in imported))`.
    - Sets the elsewhere to `new Set<string>()`.
    - When the wanted is non-empty and `!over(round)`:
      - Creates directory `repo.pool`.
      - Sets the incoming to `scratch = fs.mkdtempSync(path.join(repo.pool, INCOMING))`.
      - Awaits `each(wanted, PACKS_AT_ONCE, async ({ ref, format }) => { const fetched = await fetchPac…`.
    - When the remote's mode is "rw":
      - Updates the fresh to `fresh.filter((item) => !elsewhere.has(item))`.
      - Filters the published to items `aged`.
      - When the old is non-empty and `!over(round)`:
        - Sets the hot to `new Set<string>()`.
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
          - Sets the by name to `new Map<string, PackEntry>()`.
          - Awaits `recall(round, small, (entries) => { for (const entry of entries) byName.set(entry.name,…` (Reads this box's own packs back, two at a time: hands the entries of each the store still has to `take` in `refs` order, and returns the refs that were read or are gone for good.).
          - Sets the whole to whether the settled's length is the small's length and the by name's size exceeds `0 ? await store(round, [...byName.…`.
          - When the whole exists or the settled's length is the small's length and the by name's size is 0:
            - Filters the small to items where its sha256 is not the whole's sha256.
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
