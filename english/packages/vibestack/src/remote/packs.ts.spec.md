# Module Specification: `packs.ts`

- **Source:** `packages/vibestack/src/remote/packs.ts` (TypeScript, rev `b011e240e9fc`)
- **Coverage:** 85 explained · 0 partial · 0 opaque (85 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `PackRemote` | readonly `apiUrl: string`, readonly `token: string`, readonly `mode: "rw" \| "r"`, readonly `slug?: string` | `packs.ts:L13` |
| export interface | `PackRef` | readonly `sha256: string`, readonly `bytes: number`, readonly `entries: number`, readonly `at: string` — *Intent: A published pack: its key, size, entry count and when it was published.* | `packs.ts:L15` |
| export type | `EntryFormat` | "keyed" \| "plain" — *Intent: How a spec entry file holds its result, by the cache.ts that wrote it: "keyed" is a line of JSON saying how it was keyed and then the JSON of the result; "plain" is the JSON of the result alone, which older checkouts still write. A reader of one deletes an entry of the other, so they are never mixed in a pack or a slot.* | `packs.ts:L21` |
| export interface | `Published` | readonly `format: EntryFormat` — *Intent: A pack this box published, and the format of every entry in it.* | `packs.ts:L24` |
| export interface | `Ledger` | readonly `box: string`, readonly `imported: Readonly<Record<string, string>>`, readonly `published: readonly Published[]`, readonly `fresh: readonly string[]`, readonly `reads: Readonly<Record<string, EntryFormat>>` — *Intent: Per repo, per box: the box it belongs to, packs settled (sha256 -> when: imported, refused, gone, or this box's own once merged or aged out), packs this box published, "<slug>/<name>" entries not yet published, and per slug the format its worktrees last wrote. A published pack settled after its `at` is no longer this box's, and a ledger of another `box` (the image this box was made from) owns none. exchange() returns the whole of `box`, `imported` and `published`: a caller stores them as returned and merges only `fresh`; `reads` is the caller's.* | `packs.ts:L32-L38` |
| export interface | `PackEntry` | readonly `name: string`, readonly `bytes: Uint8Array` — *Intent: One file in a pack: `name` is "<slug>/<entry name>".* | `packs.ts:L41` |
| export interface | `BoxCache` | readonly `apiUrl: string`, readonly `token: string`, readonly `role: "box" \| "write"` — *Intent: The machine's cache credentials as a box holds them: the box token when the machine has one, else its write token.* | `packs.ts:L43` |
| export interface | `Exchanged` | readonly `ledger: Ledger`, readonly `pulled: number`, readonly `pulledBytes: number`, readonly `pushed: number`, readonly `pushedBytes: number`, readonly `rejected: number`, readonly `landed: number`, readonly `merged: number`, readonly `trouble: string \| null` | `packs.ts:L45-L61` |
| interface | `Round` | readonly `remote: PackRemote`, readonly `deadline: number`, readonly `failures: string[]`, `halted: string \| null` — *Intent: One exchange's requests: none starts once `halted` says why (the deadline passed, or the worker turned the token away).* | `packs.ts:L267-L272` |
| interface | `Reply` | readonly `status: number`, readonly `body: Buffer` | `packs.ts:L274` |
| type | `Fetched` | { readonly kind: "entries"; readonly entries: PackEntry[]; readonly bytes: number } \| { readonly kind: "gone" \| "bad" } | `packs.ts:L391` |

## Behaviors

### `ENTRY_FORMATS` (exported value)

- **Contract (declared/inferred):** Returns `readonly EntryFormat[]`

**Execution sequence:**
1. Sets `ENTRY_FORMATS` to `["keyed", "plain"]`.

<details>
<summary>Details & Provenance (`packs.ts:L22`, status: explained)</summary>

- Raw return type: `readonly EntryFormat[]`
- Source span: `packages/vibestack/src/remote/packs.ts:22-22` (offsets `1371..1443`, hash `690ea10bdc3e`)

</details>

### `emptyLedger` (exported value)

- **Contract (declared/inferred):** Returns `Ledger`

**Execution sequence:**
1. Sets `emptyLedger` to `{ box: "", imported: {}, published: [], fresh: [], reads: {} }`.

<details>
<summary>Details & Provenance (`packs.ts:L39`, status: explained)</summary>

- Raw return type: `Ledger`
- Source span: `packages/vibestack/src/remote/packs.ts:39-39` (offsets `2411..2509`, hash `2f0656aad98c`)

</details>

### `MAGIC` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `MAGIC`: Calls `Buffer.from("vspack1")`.

<details>
<summary>Details & Provenance (`packs.ts:L63`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/packs.ts:63-63` (offsets `3648..3685`, hash `a99e55383a38`)

</details>

### `sha256` (function)

- **Inputs:** `value: string | Uint8Array`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `createHash("sha256").update(value).digest("hex")`.

<details>
<summary>Details & Provenance (`packs.ts:L95`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/packs.ts:95-95` (offsets `4837..4933`, hash `9e2983e8aacf`)

</details>

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`packs.ts:L96`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/packs.ts:96-96` (offsets `4934..5074`, hash `dab8b865f3b9`)

</details>

### `sleep` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `Promise<unknown>`

**Execution sequence:**
1. Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

<details>
<summary>Details & Provenance (`packs.ts:L97`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `packages/vibestack/src/remote/packs.ts:97-97` (offsets `5075..5155`, hash `7bcc1f462d5e`)

</details>

### `breathe` (function)

- **Author intent (jsdoc):** Lets the owner's other work (its client's link, its timers) run between two entries.
- **Contract (declared/inferred):** Returns `Promise<unknown>`

**Execution sequence:**
1. Returns `new Promise((resolve) => setImmediate(resolve))`.

<details>
<summary>Details & Provenance (`packs.ts:L99`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `packages/vibestack/src/remote/packs.ts:99-99` (offsets `5248..5318`, hash `dce9de394d32`)

</details>

### `u32` (function)

- **Inputs:** `value: number`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `out`: Calls `Buffer.alloc(4)`.
2. Calls `out.writeUInt32BE(value)`.
3. Returns `out`.

<details>
<summary>Details & Provenance (`packs.ts:L100`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/packs.ts:100-100` (offsets `5319..5421`, hash `0ab6839f0619`)

</details>

### `framed` (function)

- **Inputs:** `name: string`, `bytes: number`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `8 + Buffer.byteLength(name) + bytes`.

<details>
<summary>Details & Provenance (`packs.ts:L101`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/packs.ts:101-101` (offsets `5422..5506`, hash `9e157af76b5d`)

</details>

### `endpoint` (function)

- **Inputs:** `apiUrl: string`, `target: string`, `slug: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${apiUrl.replace(/\/+$/, "")}/v8/artifacts${target}?slug=${encodeURIComponent(slug)}``.

<details>
<summary>Details & Provenance (`packs.ts:L102`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/packs.ts:102-102` (offsets `5507..5667`, hash `98629b9869e8`)

</details>

### `pack` (exported function)

- **Author intent (jsdoc):** The archive format: "vspack1", then per entry a u32 name length, the UTF-8 name, a u32 byte length and the bytes.
- **Inputs:** `entries: readonly PackEntry[]`
- **Contract (declared/inferred):** Returns `Buffer`

**Execution sequence:**
1. Returns result of: Calls `Buffer.concat([MAGIC, ...entries.flatMap(({ name, bytes }) => { const encoded = Buffer.…`.

<details>
<summary>Details & Provenance (`packs.ts:L105-L110`, status: explained)</summary>

- Raw return type: `Buffer`
- Source span: `packages/vibestack/src/remote/packs.ts:105-110` (offsets `5790..6042`, hash `2f7fc00e7bf3`)

</details>

### `unpack` (exported function)

- **Author intent (jsdoc):** The entries of a pack, in order; throws on anything that is not exactly a pack.
- **Inputs:** `bytes: Uint8Array`
- **Contract (declared/inferred):** Returns `PackEntry[]`

**Execution sequence:**
1. Stores as `buffer`: Calls `Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)`.
2. **If** `!buffer.subarray(0, MAGIC.length).equals(MAGIC)`:
   1. **Throws** `new Error("not a pack")`.
3. Sets `decoder` to `new TextDecoder("utf-8", { fatal: true })`.
4. Sets `at` to `MAGIC.length`.
5. Sets `field` to `(length: number) => { if (at + length > buffer.length) throw new Error("truncated p…`.
6. Sets `entries` to `[]`.
7. **Loops (while)** over `at < buffer.length`:
   1. Stores as `name`: Calls `decoder.decode(field(field(4).readUInt32BE()))`.
   2. Calls `entries.push({ name, bytes: field(field(4).readUInt32BE()) })`.
8. Returns `entries`.

<details>
<summary>Details & Provenance (`packs.ts:L113-L129`, status: explained)</summary>

- Raw return type: `PackEntry[]`
- Source span: `packages/vibestack/src/remote/packs.ts:113-129` (offsets `6131..6839`, hash `284473a11f00`)

</details>

### `isAsciiSpace` (function)

- **Inputs:** `byte: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `byte === 0x20 || byte === 0x09 || byte === 0x0a || byte === 0x0d`.

<details>
<summary>Details & Provenance (`packs.ts:L131`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/packs.ts:131-131` (offsets `6841..6945`, hash `9d06b286b61c`)

</details>

### `isJson` (function)

- **Inputs:** `text: Buffer`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `text.length <= PARSED_TEXT`:
   1. Calls `JSON.parse(text.toString("utf8"))`.
   2. Returns `true`.
2. Sets `start` to `0`.
3. Sets `end` to `text.length - 1`.
4. **Loops (while)** over `start <= end && isAsciiSpace(text[start]!)`:
   1. Mutates state: Increments `start`.
5. **Loops (while)** over `end >= start && isAsciiSpace(text[end]!)`:
   1. Mutates state: Decrements `end`.
6. **If** `start >= end`:
   1. Returns `false`.
7. Sets `first` to `text[start]`.
8. Sets `last` to `text[end]`.
9. Returns `(first === 123 && last === 125) || (first === 91 && last === 93)`.

<details>
<summary>Details & Provenance (`packs.ts:L133-L142`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/packs.ts:133-142` (offsets `6947..7397`, hash `fcf804ba250f`)

</details>

### `isWhy` (function)

- **Inputs:** `line: Buffer`, `stage: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `line.length > WHY_TEXT`:
   1. Returns `false`.
2. **Runs protected scope** with failure handling:
   1. Stores as `why`: Calls `JSON.parse(line.toString("utf8"))`.
   2. Returns `isRecord(why) && why.stage === stage && isRecord(why.parts)`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`packs.ts:L144-L152`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/packs.ts:144-152` (offsets `7399..7673`, hash `a5584b64fbe4`)

</details>

### `entryFormat` (exported function)

- **Author intent (jsdoc):** The format of an entry file, or null for anything a cache.ts would delete on read: the name is a spec entry's (printable ASCII, at most 255 bytes) and the bytes decompress, to a first line of JSON whose `stage` is the name's prefix and whose `parts` is an object followed by JSON ("keyed"), or to one JSON value ("plain"). A result past 16 MiB is not parsed: it must open and close as an object or an array, and decompressing it whole has already shown it was not cut short.
- **Inputs:** `name: string`, `bytes: Uint8Array`
- **Contract (declared/inferred):** Returns `EntryFormat | null`

**Execution sequence:**
1. Sets `match` to `name.length <= NAME_BYTES ? ENTRY_FILE.exec(name) : null`.
2. **If** `!match`:
   1. Returns `null`.
3. **Runs protected scope** with failure handling:
   1. Sets `text` to `match[2] === "zst" ? zstdDecompressSync(bytes, { maxOutputLength: MAX_ENTRY_TEXT })…`.
   2. Stores as `end`: Calls `text.indexOf(10)`.
   3. **If** `end >= 0 && isWhy(text.subarray(0, end), match[1]!)`:
      1. Returns `isJson(text.subarray(end + 1)) ? "keyed" : null`.
   4. Returns `isJson(text) ? "plain" : null`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`packs.ts:L161-L172`, status: explained)</summary>

- Raw return type: `EntryFormat | null`
- Source span: `packages/vibestack/src/remote/packs.ts:161-172` (offsets `8173..8751`, hash `40f68949039d`)

</details>

### `admit` (exported function)

- **Author intent (jsdoc):** The boundary check for an entry file that came from another box, or goes to one: it is what a cache.ts reading `format` keeps.
- **Inputs:** `name: string`, `bytes: Uint8Array`, `format: EntryFormat`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `entryFormat(name, bytes) === format`.

<details>
<summary>Details & Provenance (`packs.ts:L175`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/packs.ts:175-175` (offsets `8887..9011`, hash `232717343406`)

</details>

### `platformClass` (exported function)

- **Author intent (jsdoc):** Boxes share spec results only within one class: OS release, CPU architecture and the exact Node version the commands run under (`node`, with or without a leading "v"), which is not the box agent's own.
- **Inputs:** `node: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `release` to `["/etc/os-release", "/usr/lib/os-release"].map((file) => { try { return fs.readFile…`.
2. Sets `field` to `(key: string) => release.match(new RegExp(`^${key}=["']?([^"'\\n]*)`, "m"))?.[1] ??…`.
3. Returns result of: Calls `sha256(["vs-platform-v1", field("ID"), field("VERSION_ID"), process.arch, node.replace(…`.

<details>
<summary>Details & Provenance (`packs.ts:L181-L185`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/packs.ts:181-185` (offsets `9229..9707`, hash `5cc0672f209d`)

</details>

### `boxId` (exported function)

- **Author intent (jsdoc):** What names this box among the boxes of its machine: boat's id for the sandbox, else the host's name.
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `process.env.BOAT_ID || os.hostname()`.

<details>
<summary>Details & Provenance (`packs.ts:L188`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/packs.ts:188-188` (offsets `9817..9889`, hash `330d5a4c3d4d`)

</details>

### `slotOf` (exported function)

- **Author intent (jsdoc):** The writer slot a box with this id publishes to.
- **Inputs:** `id: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `createHash("sha256").update(id).digest().readUInt32BE(0) % SLOTS`.

<details>
<summary>Details & Provenance (`packs.ts:L191`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/packs.ts:191-191` (offsets `9947..10058`, hash `97871a85b5eb`)

</details>

### `slotKey` (exported function)

- **Author intent (jsdoc):** The remote key of one writer slot's index: the packs of one entry format.
- **Inputs:** `repoKey: string`, `platform: string`, `format: EntryFormat`, `slot: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `sha256(`vs-spec-slot-v2\0${repoKey}\0${platform}\0${format}\0${slot}`)`.

<details>
<summary>Details & Provenance (`packs.ts:L194-L195`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/packs.ts:194-195` (offsets `10141..10319`, hash `dac7753c6a0f`)

</details>

### `specPathPart` (exported function)

- **Author intent (jsdoc):** Whether a directory name may lie on the way to a spec cache directory: never node_modules, and nothing hidden but `.spec-cache` itself.
- **Inputs:** `part: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `part === SPEC_CACHE || (part !== "node_modules" && !part.startsWith("."))`.

<details>
<summary>Details & Provenance (`packs.ts:L198`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/packs.ts:198-198` (offsets `10464..10593`, hash `d4a06e357864`)

</details>

### `poolPath` (exported function)

- **Author intent (jsdoc):** Where "<slug>/<name>" belongs in a pool, or null. A slug is a worktree-relative spec cache directory with "/" as "~": at most 8 parts of letters, digits and "._@+-", one of them ".spec-cache", none of them "node_modules" or another hidden name (".", "..", ".git", ".cache"). Seeding turns a slug back into a directory, so nothing else may name one.
- **Inputs:** `item: string`
- **Contract (declared/inferred):** Returns `{ slug: string; name: string; } | null`

**Execution sequence:**
1. Stores as `[slug, name, extra]`: Calls `item.split("/")`.
2. **If** `slug === undefined || name === undefined || extra !== undefined || slug.length …`:
   1. Returns `null`.
3. Stores as `parts`: Calls `slug.split("~")`.
4. Returns `parts.length <= SLUG_PARTS && parts.includes(SPEC_CACHE) && parts.every((part) => SLUG_PA…`.

<details>
<summary>Details & Provenance (`packs.ts:L205-L210`, status: explained)</summary>

- Raw return type: `{ slug: string; name: string; } | null`
- Source span: `packages/vibestack/src/remote/packs.ts:205-210` (offsets `10961..11448`, hash `f439930ebe5f`)

</details>

### `boxCache` (exported function)

- **Author intent (jsdoc):** What a box's copy of turbo-cache.json grants: its box token when it has one, never the write token beside it.
- **Inputs:** `home: string`
- **Contract (declared/inferred):** Returns `BoxCache | null`

**Execution sequence:**
1. Sets `cache` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: cache = JSON.parse(fs.readFileSync(path.join(home, ".config", "vibe….
   **On failure** (`any exception`):
      1. Returns `null`.
3. **If** `!isRecord(cache) || typeof cache.apiUrl !== "string"`:
   1. Returns `null`.
4. **If** `typeof cache.boxToken === "string"`:
   1. Returns `{ apiUrl: cache.apiUrl, token: cache.boxToken, role: "box" }`.
5. Returns `typeof cache.writeToken === "string" ? { apiUrl: cache.apiUrl, token: cache.writeToken, r…`.

<details>
<summary>Details & Provenance (`packs.ts:L213-L219`, status: explained)</summary>

- Raw return type: `BoxCache | null`
- Source span: `packages/vibestack/src/remote/packs.ts:213-219` (offsets `11567..12092`, hash `c390483abd09`)

</details>

### `refused` (exported function)

- **Author intent (jsdoc):** Whether the cache worker turns this token away: true only when /v8/artifacts/status answers 401 or 403, so a worker that cannot be reached refuses nothing.
- **Inputs:** `cache: Pick<PackRemote, "apiUrl" | "token">`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `response`: Awaits `fetch(endpoint(cache.apiUrl, "/status"), { signal: AbortSignal.timeout(PROBE_MS), heade…`.
   2. Awaits `response.body?.cancel()`.
   3. Returns `response.status === 401 || response.status === 403`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`packs.ts:L222-L230`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/remote/packs.ts:222-230` (offsets `12257..12658`, hash `7554b63d989a`)

</details>

### `isPackRef` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `isRecord(value) && typeof value.sha256 === "string" && SHA256.test(value.sha256) && Numbe…`.

<details>
<summary>Details & Provenance (`packs.ts:L232-L237`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/packs.ts:232-237` (offsets `12660..13074`, hash `0c6887bd4254`)

</details>

### `oldestFirst` (function)

- **Inputs:** `refs: readonly R[]`
- **Contract (declared/inferred):** Returns `R[]`

**Execution sequence:**
1. Returns result of: Calls `[...refs].sort((a, b) => Date.parse(a.at) - Date.parse(b.at) || (a.sha256 < b.sha256 ? …`.

<details>
<summary>Details & Provenance (`packs.ts:L239`, status: explained)</summary>

- Raw return type: `R[]`
- Source span: `packages/vibestack/src/remote/packs.ts:239-239` (offsets `13076..13240`, hash `122ecde788e1`)

</details>

### `parseSlot` (function)

- **Author intent (jsdoc):** A slot's packs, the newest SLOT_REFS of them; [] for a body that is not a slot.
- **Inputs:** `body: Buffer`
- **Contract (declared/inferred):** Returns `PackRef[]`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `slot`: Calls `JSON.parse(body.toString("utf8"))`.
   2. Returns `isRecord(slot) && slot.v === 1 && Array.isArray(slot.packs) ? oldestFirst(slot.packs.filt…`.
   **On failure** (`any exception`):
      1. Returns `[]`.

<details>
<summary>Details & Provenance (`packs.ts:L242-L250`, status: explained)</summary>

- Raw return type: `PackRef[]`
- Source span: `packages/vibestack/src/remote/packs.ts:242-250` (offsets `13329..13695`, hash `8abbb0d403e6`)

</details>

### `union` (function)

- **Author intent (jsdoc):** Every listed pack once, younger than KEEP_MS, oldest first.
- **Inputs:** `lists: readonly (readonly PackRef[])[]`, `now: number`
- **Contract (declared/inferred):** Returns `PackRef[]`

**Execution sequence:**
1. Sets `byKey` to `new Map<string, PackRef>()`.
2. **Loops (for-of)** over `const ref of lists.flat()`:
   1. **If** `!byKey.has(ref.sha256) && now - Date.parse(ref.at) < KEEP_MS`:
      1. Mutates state: Stores `ref.sha256` → `ref` in `byKey`.
3. Returns result of: Calls `oldestFirst([...byKey.values()])`.

<details>
<summary>Details & Provenance (`packs.ts:L253-L257`, status: explained)</summary>

- Raw return type: `PackRef[]`
- Source span: `packages/vibestack/src/remote/packs.ts:253-257` (offsets `13764..14061`, hash `3cc4e9eb4070`)

</details>

### `each` (function)

- **Inputs:** `items: readonly T[]`, `width: number`, `work: (item: T) => Promise<void>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `next` to `0`.
2. **Runs concurrently**: `Array.from({ length: Math.min(width, items.length) }, async…`

<details>
<summary>Details & Provenance (`packs.ts:L259-L264`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/packs.ts:259-264` (offsets `14063..14345`, hash `22c7cf4e449f`)

</details>

### `over` (function)

- **Inputs:** `round: Round`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `Date.now() >= round.deadline`:
   1. Mutates state: round.halted ??= "stopped at its deadline, the next round goes on".
2. Returns `round.halted !== null`.

<details>
<summary>Details & Provenance (`packs.ts:L276-L279`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/packs.ts:276-279` (offsets `14679..14850`, hash `c961c3257ec6`)

</details>

### `pause` (function)

- **Inputs:** `round: Round`, `ms: number`
- **Contract (declared/inferred):** Returns `Promise<unknown>`

**Execution sequence:**
1. Returns result of: Calls `sleep(Math.max(0, Math.min(ms, round.deadline - Date.now())))`.

<details>
<summary>Details & Provenance (`packs.ts:L280`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `packages/vibestack/src/remote/packs.ts:280-280` (offsets `14851..14957`, hash `0b34e0bd6169`)

</details>

### `readBoundedBody` (function)

- **Author intent (jsdoc):** One Turbo v8 request, retried on a 5xx or a network failure and cut off at the round's deadline. Null when it did not happen (every try failed, or the round is halted); status 413 for an answer longer than `limit`.
- **Inputs:** `response: Response`, `limit: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<any>`

**Execution sequence:**
1. Stores as `declared`: Calls `Number(response.headers.get("content-length") ?? 0)`.
2. **If** `Number.isFinite(declared) && declared > limit`:
   1. Awaits `response.body?.cancel()`.
   2. Returns `null`.
3. **If** `!response.body`:
   1. Stores as `body`: Calls `Buffer.from(await response.arrayBuffer())`.
   2. Returns `body.length > limit ? null : body`.
4. Stores as `reader`: Calls `response.body.getReader()`.
5. Sets `chunks` to `[]`.
6. Sets `total` to `0`.
7. **Ensures cleanup afterwards** around:
   1. **Loops (for)** over `; ; `:
      1. Stores as `{ done, value }`: Awaits `reader.read()`.
      2. **If** `done`:
         1. **[Opaque expression]** `break;` (`packs.ts:L302`).
      3. Mutates state: total += value.byteLength.
      4. **If** `total > limit`:
         1. Awaits `reader.cancel()`.
         2. Returns `null`.
      5. Calls `chunks.push(Buffer.from(value.buffer, value.byteOffset, value.byteLength))`.
   2. Returns `chunks.length === 1 ? chunks[0]! : Buffer.concat(chunks, total)`.
   **Always afterwards (finally):**
      1. Calls `reader.releaseLock()`.

<details>
<summary>Details & Provenance (`packs.ts:L286-L314`, status: explained)</summary>

- Raw return type: `Promise<any>`
- Source span: `packages/vibestack/src/remote/packs.ts:286-314` (offsets `15188..16115`, hash `2050276b6718`)

</details>

### `send` (function)

- **Inputs:** `round: Round`, `method: "GET" | "PUT" | "POST"`, `target: string`, `body?: Uint8Array | string`, `limit: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Reply | null>`

**Execution sequence:**
1. Sets `why` to `""`.
2. **Loops (for)** over `let attempt = 0; attempt < TRIES; attempt++`:
   1. **If** `attempt > 0`:
      1. Awaits `pause(round, BACKOFF_MS * 2 ** (attempt - 1))`.
   2. **If** `over(round)`:
      1. Returns `null`.
   3. **Runs protected scope** with failure handling:
      1. Stores as `response`: Awaits `fetch(endpoint(round.remote.apiUrl, target, round.remote.slug), { method, signal: Abort…`.
      2. Stores as `bytes`: Awaits `readBoundedBody(response, limit)`. *(callee intent: One Turbo v8 request, retried on a 5xx or a network failure and cut off at the round's deadline. Null when it did not happen (every try failed, or the round is halted); status 413 for an answer longer than `limit`.)*
      3. **If** `bytes === null`:
         1. Returns `{ status: 413, body: Buffer.alloc(0) }`.
      4. Sets `reply` to `{ status: response.status, body: bytes }`.
      5. **If** `reply.status === 401 || reply.status === 403`:
         1. Mutates state: round.halted ??= `the cache turned this box's token away (HTTP ${reply.statu….
         2. Returns `null`.
      6. **If** `reply.status < 500`:
         1. Returns `reply`.
      7. Mutates state: why = `HTTP ${reply.status}`.
      **On failure** (`error (error)`):
         1. Mutates state: why = (error as Error).message.
3. **If** `!over(round)`:
   1. Calls `round.failures.push(`${method} ${why}`)`.
4. Returns `null`.

<details>
<summary>Details & Provenance (`packs.ts:L316-L342`, status: explained)</summary>

- Raw return type: `Promise<Reply | null>`
- Source span: `packages/vibestack/src/remote/packs.ts:316-342` (offsets `16117..17580`, hash `23773a1e1ad4`)

</details>

### `publish` (function)

- **Author intent (jsdoc):** Packs `fresh` from the pool, one pack per format at a time, and PUTs each: an entry no cache.ts would keep is dropped and counted, one that is gone or too large for a pack is dropped. Returns the published refs, the items still to publish and the count refused.
- **Inputs:** `round: Round`, `pool: string`, `fresh: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ refs: Published[]; left: string[]; refused: number; }>`

**Execution sequence:**
1. Sets `refs` to `[]`.
2. Sets `left` to `[]`.
3. Sets `open` to `new Map<EntryFormat, { entries: PackEntry[]; size: number }>()`.
4. Sets `refused` to `0`.
5. Sets `close` to `async (format: EntryFormat) => { const batch = open.get(format); open.delete(format…`.
6. **Loops (for-of)** over `const [at, item] of fresh.entries()`:
   1. **If** `over(round)`:
      1. Calls `left.push(...fresh.slice(at))`.
      2. **[Opaque expression]** `break;` (`packs.ts:L362`).
   2. Stores as `where`: Calls `poolPath(item)`. *(callee intent: Where "<slug>/<name>" belongs in a pool, or null. A slug is a worktree-relative spec cache directory with "/" as "~": at most 8 parts of letters, digits and "._@+-", one of them ".spec-cache", none of them "node_modules" or another hidden name (".", "..", ".git", ".cache"). Seeding turns a slug back into a directory, so nothing else may name one.)*
   3. **If** `!where`:
      1. **[Opaque expression]** `continue;` (`packs.ts:L364`).
   4. Sets `bytes` to `undefined`.
   5. **Runs protected scope** with failure handling:
      1. Mutates state: bytes = fs.readFileSync(path.join(pool, where.slug, where.name)).
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`packs.ts:L366`).
   6. Stores as `size`: Calls `framed(item, bytes.length)`.
   7. **If** `MAGIC.length + size > PACK_BYTES`:
      1. **[Opaque expression]** `continue;` (`packs.ts:L368`).
   8. Stores as `format`: Calls `entryFormat(where.name, bytes)`. *(callee intent: The format of an entry file, or null for anything a cache.ts would delete on read: the name is a spec entry's (printable ASCII, at most 255 bytes) and the bytes decompress, to a first line of JSON whose `stage` is the name's prefix and whose `parts` is an object followed by JSON ("keyed"), or to one JSON value ("plain"). A result past 16 MiB is not parsed: it must open and close as an object or an array, and decompressing it whole has already shown it was not cut short.)*
   9. Awaits `breathe()`. *(callee intent: Lets the owner's other work (its client's link, its timers) run between two entries.)*
   10. **If** `!format`:
      1. Mutates state: Increments `refused`.
      2. **[Opaque expression]** `continue;` (`packs.ts:L371`).
   11. **If** `(open.get(format)?.size ?? 0) + size > PACK_BYTES`:
      1. Awaits `close(format)`.
   12. Sets `batch` to `open.get(format) ?? { entries: [], size: MAGIC.length }`.
   13. Calls `batch.entries.push({ name: item, bytes })`.
   14. Mutates state: batch.size += size.
   15. Mutates state: Stores `format` → `batch` in `open`.
7. **Loops (for-of)** over `const format of ENTRY_FORMATS`:
   1. Awaits `close(format)`.
8. Returns `{ refs, left, refused }`.

<details>
<summary>Details & Provenance (`packs.ts:L349-L380`, status: explained)</summary>

- Raw return type: `Promise<{ refs: Published[]; left: string[]; refused: number; }>`
- Source span: `packages/vibestack/src/remote/packs.ts:349-380` (offsets `17861..19327`, hash `b72be5706f13`)

</details>

### `store` (function)

- **Author intent (jsdoc):** PUTs `entries` as one pack under the sha256 of its bytes; null when the store did not take it.
- **Inputs:** `round: Round`, `entries: readonly PackEntry[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PackRef | null>`

**Execution sequence:**
1. Stores as `bytes`: Calls `pack(entries)`. *(callee intent: The archive format: "vspack1", then per entry a u32 name length, the UTF-8 name, a u32 byte length and the bytes.)*
2. Stores as `key`: Calls `sha256(bytes)`.
3. Stores as `reply`: Awaits `send(round, "PUT", `/${key}`, bytes)`.
4. **If** `reply?.status === 200`:
   1. Returns `{ sha256: key, bytes: bytes.length, entries: entries.length, at: new Date().toISOString()…`.
5. **If** `reply`:
   1. Calls `round.failures.push(`PUT HTTP ${reply.status}`)`.
6. Returns `null`.

<details>
<summary>Details & Provenance (`packs.ts:L383-L389`, status: explained)</summary>

- Raw return type: `Promise<PackRef | null>`
- Source span: `packages/vibestack/src/remote/packs.ts:383-389` (offsets `19431..19843`, hash `a841e4c46d6a`)

</details>

### `fetchPack` (function)

- **Author intent (jsdoc):** A pack's entries; "gone" when the store has none under that key, "bad" when its bytes are not that key's pack, null when it could not be read now.
- **Inputs:** `round: Round`, `ref: PackRef`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Fetched | null>`

**Execution sequence:**
1. Stores as `reply`: Awaits `send(round, "GET", `/${ref.sha256}`)`.
2. **If** `!reply`:
   1. Returns `null`.
3. **If** `reply.status === 404`:
   1. Returns `{ kind: "gone" }`.
4. **If** `reply.status === 413`:
   1. Returns `{ kind: "bad" }`.
5. **If** `reply.status !== 200`:
   1. Calls `round.failures.push(`GET HTTP ${reply.status}`)`.
   2. Returns `null`.
6. **Runs protected scope** with failure handling:
   1. **If** `sha256(reply.body) !== ref.sha256`:
      1. Returns `{ kind: "bad" }`.
   2. Returns `{ kind: "entries", entries: unpack(reply.body), bytes: reply.body.length }`.
   **On failure** (`any exception`):
      1. Returns `{ kind: "bad" }`.

<details>
<summary>Details & Provenance (`packs.ts:L394-L406`, status: explained)</summary>

- Raw return type: `Promise<Fetched | null>`
- Source span: `packages/vibestack/src/remote/packs.ts:394-406` (offsets `20136..20709`, hash `bcdaf67988e7`)

</details>

### `recall` (function)

- **Author intent (jsdoc):** Reads this box's own packs back, two at a time: hands the entries of each the store still has to `take` in `refs` order, and returns the refs that were read or are gone for good.
- **Inputs:** `round: Round`, `refs: readonly R[]`, `take: (entries: readonly PackEntry[]) => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<R[]>`

**Execution sequence:**
1. Stores as `results`: Calls `new Array<Fetched | null>(refs.length).fill(null)`.
2. Awaits `each(refs.map((ref, index) => ({ ref, index })), PACKS_AT_ONCE, async ({ ref, index }) …`.
3. Sets `settled` to `[]`.
4. **Loops (for)** over `let i = 0; i < refs.length; i++`:
   1. Sets `fetched` to `results[i]`.
   2. **If** `!fetched`:
      1. **[Opaque expression]** `continue;` (`packs.ts:L417`).
   3. Calls `settled.push(refs[i]!)`.
   4. **If** `fetched.kind === "entries"`:
      1. Calls `take(fetched.entries)`.
5. Returns `settled`.

<details>
<summary>Details & Provenance (`packs.ts:L409-L422`, status: explained)</summary>

- Raw return type: `Promise<R[]>`
- Source span: `packages/vibestack/src/remote/packs.ts:409-422` (offsets `20897..21499`, hash `1a40d07d928b`)

</details>

### `mergeable` (function)

- **Author intent (jsdoc):** The oldest MERGE_AT of this box's packs in one small size class, once a class holds that many: merged, the slot lists one pack in their place.
- **Inputs:** `published: readonly R[]`
- **Contract (declared/inferred):** Returns `R[]`

**Execution sequence:**
1. **Loops (for-of)** over `const [tier, below] of MERGE_BELOW.entries()`:
   1. Stores as `small`: Calls `published.filter((ref) => ref.bytes < below && ref.bytes >= (MERGE_BELOW[tier - 1] ?? 0…`.
   2. **If** `small.length >= MERGE_AT`:
      1. Returns result of: Calls `small.slice(0, MERGE_AT)`.
2. Returns `[]`.

<details>
<summary>Details & Provenance (`packs.ts:L425-L431`, status: explained)</summary>

- Raw return type: `R[]`
- Source span: `packages/vibestack/src/remote/packs.ts:425-431` (offsets `21651..21970`, hash `ed1de023d08d`)

</details>

### `usedSince` (function)

- **Inputs:** `file: string`, `since: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns `fs.statSync(file).mtimeMs >= since`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`packs.ts:L433`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/packs.ts:433-433` (offsets `21972..22102`, hash `a19eae05addd`)

</details>

### `readSlots` (function)

- **Author intent (jsdoc):** Each slot's packs: [] when the slot does not exist or is not a slot, null when it could not be read.
- **Inputs:** `round: Round`, `keys: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<(PackRef[] | null)[] | null>`

**Execution sequence:**
1. Stores as `query`: Awaits `send(round, "POST", "", JSON.stringify({ hashes: keys }))`.
2. **If** `!query || query.status !== 200`:
   1. **If** `query`:
      1. Calls `round.failures.push(`POST HTTP ${query.status}`)`.
   2. Returns `null`.
3. Sets `found` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: found = JSON.parse(query.body.toString("utf8")).
   **On failure** (`any exception`):
      1. Mutates state: found = null.
5. **If** `!isRecord(found)`:
   1. Calls `round.failures.push("POST answered no JSON object")`.
   2. Returns `null`.
6. Stores as `slots`: Calls `keys.map(() => [])`.
7. Awaits `each(keys.map((key, slot) => ({ key, slot })).filter(({ key }) => isRecord(found[key]))…`.
8. Returns `slots`.

<details>
<summary>Details & Provenance (`packs.ts:L436-L451`, status: explained)</summary>

- Raw return type: `Promise<(PackRef[] | null)[] | null>`
- Source span: `packages/vibestack/src/remote/packs.ts:436-451` (offsets `22212..23145`, hash `4d189f8f8e2c`)

</details>

### `list` (function)

- **Author intent (jsdoc):** Writes this box's slot as the newest SLOT_REFS of what it holds and `mine`, without `retired`, until a read after the write shows exactly that: a box writing the same slot in the same moment replaces it, and each then writes the union again after a random wait.
- **Inputs:** `round: Round`, `key: string`, `listed: readonly PackRef[]`, `mine: readonly PackRef[]`, `retired: ReadonlySet<string>`, `now: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `held` to `listed`.
2. **Loops (for)** over `let write = 0; write < SLOT_WRITES; write++`:
   1. Stores as `packs`: Calls `union([mine, held.filter((ref) => !retired.has(ref.sha256))], now).slice(-SLOT_REFS)`.
   2. Sets `there` to `new Set(held.map((ref) => ref.sha256))`.
   3. **If** `packs.length === held.length && packs.every((ref) => there.has(ref.sha256))`:
      1. Returns `void`.
   4. **If** `write > 0`:
      1. Awaits `pause(round, SETTLE_MS * 2 ** write * Math.random())`.
   5. Stores as `put`: Awaits `send(round, "PUT", `/${key}`, Buffer.from(JSON.stringify({ v: 1, packs })))`.
   6. **If** `put?.status !== 200`:
      1. **If** `put`:
         1. Calls `round.failures.push(`PUT HTTP ${put.status}`)`.
      2. Returns `void`.
   7. Awaits `pause(round, SETTLE_MS * (0.5 + Math.random()))`.
   8. Stores as `read`: Awaits `send(round, "GET", `/${key}`, undefined, SLOT_BYTES)`.
   9. **If** `read?.status !== 200`:
      1. Returns `void`.
   10. Mutates state: held = parseSlot(read.body).
3. Calls `round.failures.push(`another box kept replacing this box's slot through ${SLOT_WRITES} …`.

<details>
<summary>Details & Provenance (`packs.ts:L458-L476`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/packs.ts:458-476` (offsets `23426..24519`, hash `842c795a796c`)

</details>

### `place` (function)

- **Author intent (jsdoc):** Links `bytes` into <pool>/<slug>/<name> through a scratch file; false when that name is already there.
- **Inputs:** `pool: string`, `scratch: string`, `slug: string`, `name: string`, `bytes: Uint8Array`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `target`: Calls `path.join(pool, slug, name)`.
2. **If** `fs.existsSync(target)`:
   1. Returns `false`.
3. Stores as `staged`: Calls `path.join(scratch, name)`.
4. Calls `fs.writeFileSync(staged, bytes)`.
5. **Runs protected scope** with failure handling:
   1. Calls `fs.mkdirSync(path.dirname(target), { recursive: true })`.
   2. Calls `fs.linkSync(staged, target)`.
   3. Returns `true`.
   **On failure** (`error (error)`):
      1. **If** `(error as NodeJS.ErrnoException).code === "EEXIST"`:
         1. Returns `false`.
      2. **Throws** `error`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(staged, { force: true })`.

<details>
<summary>Details & Provenance (`packs.ts:L479-L494`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/packs.ts:479-494` (offsets `24631..25191`, hash `a1e00149d041`)

</details>

### `mb` (function)

- **Inputs:** `bytes: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `(bytes / 1e6).toFixed(1)`.

<details>
<summary>Details & Provenance (`packs.ts:L496`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/packs.ts:496-496` (offsets `25193..25248`, hash `2b84d75bc25f`)

</details>

### `shareParts` (exported function)

- **Author intent (jsdoc):** What rounds with the shared store did, as the parts of one line; [] when they did nothing worth a line.
- **Inputs:** `did: Pick<Exchanged, "pulled" | "pulledBytes" | "lan…`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `[ did.pulled > 0 ? `pulled ${did.pulled} pack(s) (${mb(did.pulledBytes)} MB, ${did.land…`.

<details>
<summary>Details & Provenance (`packs.ts:L499-L507`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/packs.ts:499-507` (offsets `25361..25904`, hash `c4feeee599ef`)

</details>

### `exchange` (exported function)

- **Author intent (jsdoc):** One round with the shared store for one repository. Both modes: import the packs this box lacks, of the formats its worktrees read (every format while none is known), into `pool`; an entry for a slug that reads another format is left out. Mode "rw", after that: republish the entries still in use of this box's packs that aged out, publish `fresh` as packs per format without the entries the imported packs already hold, merge this box's small packs once there are eight of a size, and list the result in this box's slot of each format. Mode "r" publishes nothing and returns no `fresh`. A ledger of another box hands over what it settled and nothing it published. Never throws and prints nothing: a refused entry or pack counts as rejected, a failed request leaves its work for the next round, and what went wrong is `trouble`. Past `deadline` (epoch ms) no request starts and those in flight are cut off, so a caller waiting on an exit is held no longer.
- **Inputs:** `remote: PackRemote`, `repo: { readonly key: string; readonly platformClass:…`, `ledger: Ledger`, `deadline?: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Exchanged>`

**Execution sequence:**
1. Stores as `box`: Calls `boxId()`. *(callee intent: What names this box among the boxes of its machine: boat's id for the sandbox, else the host's name.)*
2. Stores as `own`: Calls `slotOf(box)`. *(callee intent: The writer slot a box with this id publishes to.)*
3. Sets `round` to `{ remote, deadline: deadline ?? Infinity, failures: [], halted: null }`.
4. Stores as `now`: Calls `Date.now()`.
5. Sets `aged` to `(ref: PackRef) => now - Date.parse(ref.at) >= KEEP_MS`.
6. Stores as `imported`: Calls `Object.fromEntries(Object.entries(ledger.imported).filter(([, at]) => now - Date.parse(…`.
7. Sets `settle` to `(refs: readonly PackRef[]) => { for (const ref of refs) imported[ref.sha256] = new …`.
8. Sets `settledSince` to `(ref: PackRef) => Date.parse(imported[ref.sha256] ?? "") >= Date.parse(ref.at)`.
9. **If** `ledger.box !== box`:
   1. Calls `settle(ledger.published)`.
10. Stores as `published`: Calls `oldestFirst(ledger.published.filter((ref) => !settledSince(ref))).filter((ref) => remot…`.
11. Sets `fresh` to `remote.mode === "rw" ? [...new Set(ledger.fresh)] : []`.
12. Sets `retired` to `new Set<string>()`.
13. Sets `pushed` to `0`.
14. Sets `pushedBytes` to `0`.
15. Sets `pulled` to `0`.
16. Sets `pulledBytes` to `0`.
17. Sets `landed` to `0`.
18. Sets `rejected` to `0`.
19. Sets `merged` to `0`.
20. Sets `scratch` to `null`.
21. Sets `result` to `(): Exchanged => ({ ledger: { box, imported, published, fresh, reads: ledger.reads …`.
22. **If** `now >= round.deadline`:
   1. Returns result of: Calls `result()`.
23. **Runs protected scope** with failure handling:
   1. Stores as `keys`: Calls `ENTRY_FORMATS.flatMap((format) => Array.from({ length: SLOTS }, (_, slot) => ({ format,…`.
   2. Stores as `slots`: Awaits `readSlots(round, keys.map(({ key }) => key))`. *(callee intent: Each slot's packs: [] when the slot does not exist or is not a slot, null when it could not be read.)*
   3. **If** `slots`:
      1. Sets `listedIn` to `(format: EntryFormat) => keys.flatMap((key, at) => (key.format === format ? [slots[…`.
      2. Sets `written` to `new Set(Object.values(ledger.reads))`.
      3. Sets `reading` to `written.size > 0 ? ENTRY_FORMATS.filter((format) => written.has(format)) : ENTRY_FO…`.
      4. Sets `mine` to `new Set(published.map((ref) => ref.sha256))`.
      5. Stores as `wanted`: Calls `reading .flatMap((format) => union(listedIn(format).filter((slot) => slot !== null), no…`.
      6. Sets `elsewhere` to `new Set<string>()`.
      7. **If** `wanted.length > 0 && !over(round)`:
         1. Calls `fs.mkdirSync(repo.pool, { recursive: true })`.
         2. Sets `incoming` to `scratch = fs.mkdtempSync(path.join(repo.pool, INCOMING))`.
         3. Awaits `each(wanted, PACKS_AT_ONCE, async ({ ref, format }) => { const fetched = await fetchPac…`.
      8. **If** `remote.mode === "rw"`:
         1. Mutates state: fresh = fresh.filter((item) => !elsewhere.has(item)).
         2. Stores as `old`: Calls `published.filter(aged)`.
         3. **If** `old.length > 0 && !over(round)`:
            1. Sets `hot` to `new Set<string>()`.
            2. Stores as `settled`: Awaits `recall(round, old, (entries) => { for (const { name } of entries) if (poolPath(name) !=…`. *(callee intent: Reads this box's own packs back, two at a time: hands the entries of each the store still has to `take` in `refs` order, and returns the refs that were read or are gone for good.)*
            3. Mutates state: fresh = [...new Set([...fresh, ...hot])].
            4. Calls `settle(settled)`.
            5. **Loops (for-of)** over `const ref of settled`:
               1. Calls `retired.add(ref.sha256)`.
            6. Mutates state: published = published.filter((ref) => !settled.includes(ref)).
         4. **If** `fresh.length > 0`:
            1. Stores as `done`: Awaits `publish(round, repo.pool, fresh)`. *(callee intent: Packs `fresh` from the pool, one pack per format at a time, and PUTs each: an entry no cache.ts would keep is dropped and counted, one that is gone or too large for a pack is dropped. Returns the published refs, the items still to publish and the count refused.)*
            2. Mutates state: published = oldestFirst([...published, ...done.refs.filter((ref) => !pu….
            3. Mutates state: fresh = done.left.
            4. Mutates state: rejected += done.refused.
            5. Mutates state: pushed = done.refs.length.
            6. Mutates state: pushedBytes = done.refs.reduce((sum, ref) => sum + ref.bytes, 0).
         5. **Loops (for-of)** over `const format of ENTRY_FORMATS`:
            1. Stores as `small`: Calls `mergeable(published.filter((ref) => ref.format === format && !aged(ref)))`. *(callee intent: The oldest MERGE_AT of this box's packs in one small size class, once a class holds that many: merged, the slot lists one pack in their place.)*
            2. **If** `small.length > 0 && !over(round)`:
               1. Sets `byName` to `new Map<string, PackEntry>()`.
               2. Stores as `settled`: Awaits `recall(round, small, (entries) => { for (const entry of entries) byName.set(entry.name,…`. *(callee intent: Reads this box's own packs back, two at a time: hands the entries of each the store still has to `take` in `refs` order, and returns the refs that were read or are gone for good.)*
               3. Sets `whole` to `settled.length === small.length && byName.size > 0 ? await store(round, [...byName.…`.
               4. **If** `whole || settled.length === small.length && byName.size === 0`:
                  1. Stores as `gone`: Calls `small.filter((ref) => ref.sha256 !== whole?.sha256)`.
                  2. Calls `settle(gone)`.
                  3. **Loops (for-of)** over `const ref of gone`:
                     1. Calls `retired.add(ref.sha256)`.
                  4. Mutates state: published = oldestFirst([...published.filter((ref) => !small.includes(r….
                  5. Mutates state: merged += whole ? gone.length : 0.
            3. Stores as `at`: Calls `keys.findIndex((key) => key.format === format && key.slot === own)`.
            4. Sets `listed` to `slots[at]`.
            5. **If** `listed`:
               1. Awaits `list(round, keys[at]!.key, listed, published.filter((ref) => ref.format === format).map…`. *(callee intent: Writes this box's slot as the newest SLOT_REFS of what it holds and `mine`, without `retired`, until a read after the write shows exactly that: a box writing the same slot in the same moment replaces it, and each then writes the union again after a random wait.)*
   **On failure** (`error (error)`):
      1. Calls `round.failures.push((error as Error).message)`.
   **Always afterwards (finally):**
      1. **If** `scratch`:
         1. Calls `fs.rmSync(scratch, { recursive: true, force: true })`.
24. Returns result of: Calls `result()`.

<details>
<summary>Details & Provenance (`packs.ts:L520-L634`, status: explained)</summary>

- Raw return type: `Promise<Exchanged>`
- Source span: `packages/vibestack/src/remote/packs.ts:520-634` (offsets `26898..33586`, hash `27226f480823`)

</details>
