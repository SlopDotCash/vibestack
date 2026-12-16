# Module Specification: `prototypes.ts`

- **Source:** `packages/studio/src/prototypes.ts` (TypeScript, rev `5b6e13d0eab8`)
- **Coverage:** 49 explained · 0 partial · 0 opaque (49 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `PrototypeStamps` | readonly `combined: string`, readonly `filesStamp: string`, readonly `notesStamp: string` | `prototypes.ts:L54-L58` |
| export interface | `PrototypeAsset` | readonly `body: Uint8Array`, readonly `contentType: string`, readonly `isHtml: boolean` | `prototypes.ts:L60-L64` |
| export class | `PrototypeError` | extends Error | `prototypes.ts:L66-L74` |
| interface | `ScannedFile` | readonly `rel: string`, readonly `real: string`, readonly `stat: fs.BigIntStats` | `prototypes.ts:L179-L183` |

## Behaviors

### `PROTO_NOTES_MAX_BYTES` (exported value)

- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `PROTO_NOTES_MAX_BYTES` to `32 * 1024`.

<details>
<summary>Details & Provenance (`prototypes.ts:L22`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/studio/src/prototypes.ts:22-22` (offsets `599..646`, hash `e90d8457cc51`)

</details>

### `shortHash` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `createHash("sha256").update(text).digest("hex").slice(0, 12)`.

<details>
<summary>Details & Provenance (`prototypes.ts:L76-L78`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/prototypes.ts:76-78` (offsets `1861..1976`, hash `d1dbf32d800f`)

</details>

### `round1` (function)

- **Inputs:** `value: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `Math.round(value * 10) / 10`.

<details>
<summary>Details & Provenance (`prototypes.ts:L80-L82`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/studio/src/prototypes.ts:80-82` (offsets `1978..2058`, hash `3616126045b4`)

</details>

### `parseProtoFile` (exported function)

- **Inputs:** `raw: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `typeof raw !== "string" || raw.length === 0`:
   1. **Throws** `new PrototypeError(400, "invalid prototype file path")`.
2. **If** `raw.includes("\0") || raw.includes("\\") || raw.startsWith("/") || raw.endsWith…`:
   1. **Throws** `new PrototypeError(400, "invalid prototype file path")`.
3. Stores as `segments`: Calls `raw.split("/")`.
4. **Loops (for-of)** over `const segment of segments`:
   1. **If** `segment.length === 0 || segment === "." || segment === ".." || segment.startsWi…`:
      1. **Throws** `new PrototypeError(400, "invalid prototype file path")`.
5. Returns result of: Calls `segments.join("/")`.

<details>
<summary>Details & Provenance (`prototypes.ts:L84-L98`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/prototypes.ts:84-98` (offsets `2060..2679`, hash `397936609d9e`)

</details>

### `resolveProtoDir` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ protoDir: string; realRoot: string; } | undefined`

**Execution sequence:**
1. Stores as `protoDir`: Calls `path.join(root, PROTO_DIR)`.
2. Stores as `stat`: Calls `fs.lstatSync(protoDir, { throwIfNoEntry: false })`.
3. **If** `!stat`:
   1. Returns `undefined`.
4. **If** `stat.isSymbolicLink()`:
   1. **Throws** `new PrototypeError(403, "prototype directory must not be a symlink")`.
5. **If** `!stat.isDirectory()`:
   1. **Throws** `new PrototypeError(403, "prototype path is not a directory")`.
6. Returns `{ protoDir, realRoot: fs.realpathSync(protoDir) }`.

<details>
<summary>Details & Provenance (`prototypes.ts:L100-L111`, status: explained)</summary>

- Raw return type: `{ protoDir: string; realRoot: string; } | undefined`
- Source span: `packages/studio/src/prototypes.ts:100-111` (offsets `2681..3199`, hash `316cc2c90a37`)

</details>

### `containFile` (function)

- **Inputs:** `realRoot: string`, `relPosix: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `segments`: Calls `relPosix.split("/")`.
2. Sets `current` to `realRoot`.
3. **Loops (for)** over `let i = 0; i < segments.length - 1; i++`:
   1. Mutates state: current = path.join(current, segments[i]).
   2. Stores as `dirStat`: Calls `fs.lstatSync(current, { throwIfNoEntry: false })`.
   3. **If** `!dirStat`:
      1. **Throws** `new PrototypeError(404, "prototype file not found")`.
   4. **If** `dirStat.isSymbolicLink() || !dirStat.isDirectory()`:
      1. **Throws** `new PrototypeError(403, "prototype path is not accessible")`.
4. Stores as `candidate`: Calls `path.join(current, segments[segments.length - 1])`.
5. Stores as `stat`: Calls `fs.lstatSync(candidate, { throwIfNoEntry: false })`.
6. **If** `!stat`:
   1. **Throws** `new PrototypeError(404, "prototype file not found")`.
7. **If** `stat.isSymbolicLink() || !stat.isFile()`:
   1. **Throws** `new PrototypeError(403, "prototype file is not accessible")`.
8. Stores as `realFile`: Calls `fs.realpathSync(candidate)`.
9. **If** `!realFile.startsWith(realRoot + path.sep)`:
   1. **Throws** `new PrototypeError(403, "prototype path escapes prototype/")`.
10. Returns `realFile`.

<details>
<summary>Details & Provenance (`prototypes.ts:L113-L135`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/prototypes.ts:113-135` (offsets `3201..4251`, hash `804bc2746b24`)

</details>

### `decodeHtmlEntities` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text.replace(/&(?:#(\d+)|#x([0-9a-fA-F]+)|([a-zA-Z]+));/g, (full, dec, hex, named) => {…`.

<details>
<summary>Details & Provenance (`prototypes.ts:L137-L150`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/prototypes.ts:137-150` (offsets `4253..4874`, hash `15d33f9a532e`)

</details>

### `readPrefixUtf8` (function)

- **Inputs:** `realFile: string`, `maxBytes: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `fd`: Calls `fs.openSync(realFile, "r")`.
2. **Ensures cleanup afterwards** around:
   1. Stores as `buffer`: Calls `Buffer.allocUnsafe(maxBytes)`.
   2. Stores as `bytesRead`: Calls `fs.readSync(fd, buffer, 0, maxBytes, 0)`.
   3. Returns result of: Calls `buffer.subarray(0, bytesRead).toString("utf8")`.
   **Always afterwards (finally):**
      1. Calls `fs.closeSync(fd)`.

<details>
<summary>Details & Provenance (`prototypes.ts:L152-L161`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/prototypes.ts:152-161` (offsets `4876..5207`, hash `2ce3f32ecf22`)

</details>

### `extractTitle` (function)

- **Inputs:** `realFile: string`, `relPosix: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `fallback`: Calls `path.posix.basename(relPosix, path.posix.extname(relPosix))`.
2. **Runs protected scope** with failure handling:
   1. Stores as `chunk`: Calls `readPrefixUtf8(realFile, TITLE_SCAN_BYTES)`.
   2. Stores as `openMatch`: Calls `/<title\b[^>]*>/i.exec(chunk)`.
   3. **If** `!openMatch`:
      1. Returns `fallback`.
   4. Sets `start` to `openMatch.index + openMatch[0].length`.
   5. Stores as `closeRel`: Calls `chunk.slice(start).search(/<\/title\s*>/i)`.
   6. **If** `closeRel < 0`:
      1. Returns `fallback`.
   7. Stores as `cleaned`: Calls `Array.from(decodeHtmlEntities(chunk.slice(start, start + closeRel)).replace(/\s+/g, " "…`.
   8. Returns `cleaned || fallback`.
   **On failure** (`any exception`):
      1. Returns `fallback`.

<details>
<summary>Details & Provenance (`prototypes.ts:L163-L177`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/prototypes.ts:163-177` (offsets `5209..5899`, hash `e81fa7ad2976`)

</details>

### `walkProtoFiles` (function)

- **Inputs:** `realRoot: string`
- **Contract (declared/inferred):** Returns `ScannedFile[]`

**Execution sequence:**
1. Sets `found` to `[]`.
2. Sets `visit` to `(dir: string, prefix: string) => { const entries = fs.readdirSync(dir, { withFileTy…`.
3. Calls `visit(realRoot, "")`.
4. Calls `found.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0))`.
5. Returns `found`.

<details>
<summary>Details & Provenance (`prototypes.ts:L185-L209`, status: explained)</summary>

- Raw return type: `ScannedFile[]`
- Source span: `packages/studio/src/prototypes.ts:185-209` (offsets `6010..7059`, hash `a41acb3fb26d`)

</details>

### `makeProtoToken` (exported function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `randomBytes(16).toString("hex")`.

<details>
<summary>Details & Provenance (`prototypes.ts:L212-L214`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/prototypes.ts:212-214` (offsets `7084..7170`, hash `a2bd7ddfbf35`)

</details>

### `matchesProtoToken` (exported function)

- **Inputs:** `candidate: string`, `expected: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `a`: Calls `Buffer.from(candidate, "utf8")`.
2. Stores as `b`: Calls `Buffer.from(expected, "utf8")`.
3. Returns `a.byteLength === b.byteLength && timingSafeEqual(a, b)`.

<details>
<summary>Details & Provenance (`prototypes.ts:L217-L221`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/prototypes.ts:217-221` (offsets `7195..7430`, hash `1255759b12aa`)

</details>

### `prototypeInfo` (function)

- **Inputs:** `realFile: string`, `relPosix: string`, `stat: fs.BigIntStats`
- **Contract (declared/inferred):** Returns `Pick<PrototypeFile, "stories" | "title">`

**Execution sequence:**
1. Sets `stamp` to ``${stat.ino}\0${stat.mtimeNs}\0${stat.ctimeNs}\0${stat.size}``.
2. Stores as `hit`: Calls `titleCache.get(realFile)`.
3. **If** `hit && hit.stamp === stamp`:
   1. Returns `hit.info`.
4. Stores as `title`: Calls `extractTitle(realFile, relPosix)`.
5. Sets `markup` to `{ bindings: [], errors: [] }`.
6. Stores as `html`: Calls `fs.readFileSync(realFile, "utf8")`.
7. **If** `/data-story/i.test(html)`:
   1. Calls `htmlBindings(relPosix, html, markup)`.
8. Sets `stories` to `[...new Set(markup.bindings.map((link) => link.id).filter(Boolean))]`.
9. Sets `info` to `{ title, ...(stories.length ? { stories } : {}) }`.
10. **If** `titleCache.size >= TITLE_CACHE_LIMIT`:
   1. Sets `oldest` to `titleCache.keys().next().value`.
   2. **If** `oldest !== undefined`:
      1. Mutates state: Removes `oldest` from `titleCache`.
11. Mutates state: Stores `realFile` → `{ stamp, info }` in `titleCache`.
12. Returns `info`.

<details>
<summary>Details & Provenance (`prototypes.ts:L226-L242`, status: explained)</summary>

- Raw return type: `Pick<PrototypeFile, "stories" | "title">`
- Source span: `packages/studio/src/prototypes.ts:226-242` (offsets `7569..8425`, hash `bf76447d625e`)

</details>

### `stampsFromScan` (function)

- **Inputs:** `realRoot: string`, `files: readonly ScannedFile[]`
- **Contract (declared/inferred):** Returns `PrototypeStamps`

**Execution sequence:**
1. Stores as `filesStamp`: Calls `shortHash( files.map((f) => `${f.rel}\0${f.stat.ino}\0${f.stat.mtimeNs}\0${f.stat.ctime…`.
2. Stores as `notesPath`: Calls `path.join(realRoot, NOTES_FILE)`.
3. Stores as `noteStat`: Calls `fs.lstatSync(notesPath, { bigint: true, throwIfNoEntry: false })`.
4. Sets `notesStamp` to `!noteStat ? "absent" : noteStat.isSymbolicLink() || !noteStat.isFile() ? "invalid" …`.
5. Returns `{ combined: shortHash(`${filesStamp}\0${notesStamp}`), filesStamp, notesStamp }`.

<details>
<summary>Details & Provenance (`prototypes.ts:L244-L256`, status: explained)</summary>

- Raw return type: `PrototypeStamps`
- Source span: `packages/studio/src/prototypes.ts:244-256` (offsets `8427..9115`, hash `a80ad428ebff`)

</details>

### `prototypeStamps` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `PrototypeStamps`

**Execution sequence:**
1. Sets `resolved` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: resolved = resolveProtoDir(root).
   **On failure** (`any exception`):
      1. Returns `{ combined: "invalid", filesStamp: "invalid", notesStamp: "invalid" }`.
3. **If** `!resolved`:
   1. Returns `{ combined: "missing", filesStamp: "missing", notesStamp: "missing" }`.
4. Returns result of: Calls `stampsFromScan(resolved.realRoot, walkProtoFiles(resolved.realRoot))`.

<details>
<summary>Details & Provenance (`prototypes.ts:L258-L269`, status: explained)</summary>

- Raw return type: `PrototypeStamps`
- Source span: `packages/studio/src/prototypes.ts:258-269` (offsets `9117..9579`, hash `d6e7422bb126`)

</details>

### `collectProtoDirs` (function)

- **Inputs:** `realRoot: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `dirs` to `[realRoot]`.
2. Sets `walk` to `(dir: string) => { let entries: fs.Dirent[]; try { entries = fs.readdirSync(dir, { …`.
3. Calls `walk(realRoot)`.
4. Returns `dirs`.

<details>
<summary>Details & Provenance (`prototypes.ts:L271-L297`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/src/prototypes.ts:271-297` (offsets `9581..10308`, hash `971b2f3408a2`)

</details>

### `watchPrototypeTree` (exported function)

- **Inputs:** `root: string`, `onChange: () => void`
- **Contract (declared/inferred):** Returns `{ close(): void; }`

**Execution sequence:**
1. Sets `watchers` to `new Map<string, fs.FSWatcher>()`.
2. Sets `parentWatch` to `undefined`.
3. Sets `pollTimer` to `undefined`.
4. Sets `closed` to `false`.
5. Sets `lastStamp` to `prototypeStamps(root).combined`.
6. Sets `checkChanged` to `() => { if (closed) return; syncWatchers(); const next = prototypeStamps(root).comb…`.
7. Sets `closeDirWatchers` to `() => { for (const w of watchers.values()) { try { w.close(); } catch { continue; }…`.
8. Sets `syncWatchers` to `() => { if (closed) return; let resolved: { protoDir: string; realRoot: string } | …`.
9. **Runs protected scope** with failure handling:
   1. Mutates state: parentWatch = fs.watch(root, { recursive: false, persistent: false }, (_e….
   2. Calls `parentWatch.on("error", () => { parentWatch?.close(); parentWatch = undefined; })`.
   **On failure** (`any exception`):
      1. Mutates state: parentWatch = undefined.
10. Calls `syncWatchers()`.
11. **Implements service methods:**
   **Method** `close()`:
      1. Mutates state: closed = true.
      2. **If** `pollTimer`:
         1. Calls `clearInterval(pollTimer)`.
         2. Mutates state: pollTimer = undefined.
      3. Closes `parentWatch`.
      4. Mutates state: parentWatch = undefined.
      5. Calls `closeDirWatchers()`.

<details>
<summary>Details & Provenance (`prototypes.ts:L300-L395`, status: explained)</summary>

- Raw return type: `{ close(): void; }`
- Source span: `packages/studio/src/prototypes.ts:300-395` (offsets `10333..12801`, hash `d3537e177ea3`)

</details>

### `parsePctPoint` (function)

- **Inputs:** `raw: unknown`, `field: string`, `status: number`
- **Contract (declared/inferred):** Returns `PctPoint`

**Execution sequence:**
1. **If** `!Array.isArray(raw) || raw.length !== 2`:
   1. **Throws** `new PrototypeError(status, `${field} must be a [x, y] pair`)`.
2. Sets `[x, y]` to `raw`.
3. **If** `typeof x !== "number" || typeof y !== "number" || !Number.isFinite(x) || !Numbe…`:
   1. **Throws** `new PrototypeError(status, `${field} coordinates must be finite numbers`)`.
4. **If** `x < 0 || x > 100 || y < 0 || y > 100`:
   1. **Throws** `new PrototypeError(status, `${field} coordinates must be between 0 and 100`)`.
5. Returns `[round1(x), round1(y)]`.

<details>
<summary>Details & Provenance (`prototypes.ts:L397-L409`, status: explained)</summary>

- Raw return type: `PctPoint`
- Source span: `packages/studio/src/prototypes.ts:397-409` (offsets `12803..13393`, hash `13de91a6268b`)

</details>

### `parseNoteText` (function)

- **Inputs:** `raw: unknown`, `status: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `typeof raw !== "string"`:
   1. **Throws** `new PrototypeError(status, "note must be a string")`.
2. Stores as `trimmed`: Calls `raw.trim()`.
3. **If** `trimmed.length < 1 || trimmed.length > MAX_NOTE_LEN`:
   1. **Throws** `new PrototypeError(status, `note must be between 1 and ${MAX_NOTE_LEN} characte…`.
4. Returns `trimmed`.

<details>
<summary>Details & Provenance (`prototypes.ts:L411-L420`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/prototypes.ts:411-420` (offsets `13395..13767`, hash `7ebd89f59690`)

</details>

### `parseOptionalBounded` (function)

- **Inputs:** `raw: unknown`, `maxLen: number`, `field: string`, `status: number`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `raw === undefined`:
   1. Returns `undefined`.
2. **If** `typeof raw !== "string"`:
   1. **Throws** `new PrototypeError(status, `${field} must be a string`)`.
3. Stores as `trimmed`: Calls `raw.trim()`.
4. **If** `trimmed.length === 0`:
   1. Returns `undefined`.
5. **If** `trimmed.length > maxLen`:
   1. **Throws** `new PrototypeError(status, `${field} must be at most ${maxLen} characters`)`.
6. Returns `trimmed`.

<details>
<summary>Details & Provenance (`prototypes.ts:L422-L433`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/prototypes.ts:422-433` (offsets `13769..14248`, hash `2294bae8a84c`)

</details>

### `parseOptionalVp` (function)

- **Inputs:** `raw: unknown`, `status: number`
- **Contract (declared/inferred):** Returns `"m" | undefined`

**Execution sequence:**
1. **If** `raw === undefined`:
   1. Returns `undefined`.
2. **If** `raw !== "m"`:
   1. **Throws** `new PrototypeError(status, "vp must be 'm'")`.
3. Returns `"m"`.

<details>
<summary>Details & Provenance (`prototypes.ts:L435-L441`, status: explained)</summary>

- Raw return type: `"m" | undefined`
- Source span: `packages/studio/src/prototypes.ts:435-441` (offsets `14250..14477`, hash `0a8ef9f11c35`)

</details>

### `canonicalNote` (function)

- **Inputs:** `note: PrototypeNote`
- **Contract (declared/inferred):** Returns `PrototypeNote`

**Execution sequence:**
1. Returns `{ id: note.id, file: note.file, ...(note.sel !== undefined ? { sel: note.sel } : {}), ...…`.

<details>
<summary>Details & Provenance (`prototypes.ts:L443-L454`, status: explained)</summary>

- Raw return type: `PrototypeNote`
- Source span: `packages/studio/src/prototypes.ts:443-454` (offsets `14479..14859`, hash `338a023dcc43`)

</details>

### `serializeNotes` (function)

- **Inputs:** `notes: readonly PrototypeNote[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `notes.length === 0`:
   1. Returns `'{\n "v": 1,\n "notes": []\n}\n'`.
2. Stores as `lines`: Calls `notes.map((entry) => ` ${JSON.stringify(canonicalNote(entry))}`)`.
3. Returns ``{\n "v": 1,\n "notes": [\n${lines.join(",\n")}\n ]\n}\n``.

<details>
<summary>Details & Provenance (`prototypes.ts:L456-L460`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/prototypes.ts:456-460` (offsets `14861..15154`, hash `aa10459fbf32`)

</details>

### `writeAtomic` (function)

- **Inputs:** `file: string`, `text: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `temporary` to ``${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp``.
2. **Ensures cleanup afterwards** around:
   1. Calls `fs.writeFileSync(temporary, text, "utf8")`.
   2. Calls `fs.renameSync(temporary, file)`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(temporary, { force: true })`.

<details>
<summary>Details & Provenance (`prototypes.ts:L462-L470`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/prototypes.ts:462-470` (offsets `15156..15450`, hash `e0c9d30193fe`)

</details>

### `parseStoredNote` (function)

- **Inputs:** `raw: unknown`
- **Contract (declared/inferred):** Returns `PrototypeNote`

**Execution sequence:**
1. **If** `raw === null || typeof raw !== "object" || Array.isArray(raw)`:
   1. **Throws** `new PrototypeError(409, "invalid prototype/.notes.json: note entry must be an o…`.
2. Sets `rec` to `raw`.
3. **If** `typeof rec.id !== "string" || rec.id.trim().length === 0`:
   1. **Throws** `new PrototypeError(409, "invalid prototype/.notes.json: note id is required")`.
4. Sets `file` to `undefined`.
5. **Runs protected scope** with failure handling:
   1. Mutates state: file = parseProtoFile(rec.file).
   **On failure** (`any exception`):
      1. **Throws** `new PrototypeError(409, "invalid prototype/.notes.json: invalid note file path")`.
6. Stores as `xy`: Calls `parsePctPoint(rec.xy, "xy", 409)`.
7. Stores as `sel`: Calls `parseOptionalBounded(rec.sel, MAX_SEL_LEN, "sel", 409)`.
8. Stores as `txt`: Calls `parseOptionalBounded(rec.txt, MAX_TXT_LEN, "txt", 409)`.
9. Sets `at` to `rec.at === undefined ? undefined : parsePctPoint(rec.at, "at", 409)`.
10. Stores as `vp`: Calls `parseOptionalVp(rec.vp, 409)`.
11. Stores as `note`: Calls `parseNoteText(rec.note, 409)`.
12. Returns result of: Calls `canonicalNote({ id: rec.id.trim(), file, xy, sel, txt, at, vp, note })`.

<details>
<summary>Details & Provenance (`prototypes.ts:L472-L493`, status: explained)</summary>

- Raw return type: `PrototypeNote`
- Source span: `packages/studio/src/prototypes.ts:472-493` (offsets `15452..16498`, hash `fe18168b0002`)

</details>

### `readNotesStrict` (function)

- **Inputs:** `realRoot: string`
- **Contract (declared/inferred):** Returns `PrototypeNote[]`

**Execution sequence:**
1. Stores as `notesPath`: Calls `path.join(realRoot, NOTES_FILE)`.
2. Stores as `stat`: Calls `fs.lstatSync(notesPath, { throwIfNoEntry: false })`.
3. **If** `!stat`:
   1. Returns `[]`.
4. **If** `stat.isSymbolicLink() || !stat.isFile()`:
   1. **Throws** `new PrototypeError(409, "prototype/.notes.json must be a regular file")`.
5. Stores as `realNotes`: Calls `fs.realpathSync(notesPath)`.
6. **If** `!realNotes.startsWith(realRoot + path.sep)`:
   1. **Throws** `new PrototypeError(409, "prototype/.notes.json escapes prototype/")`.
7. Sets `parsed` to `undefined`.
8. **Runs protected scope** with failure handling:
   1. Mutates state: parsed = JSON.parse(fs.readFileSync(realNotes, "utf8")).
   **On failure** (`any exception`):
      1. **Throws** `new PrototypeError(409, "prototype/.notes.json is not valid JSON")`.
9. **If** `parsed === null || typeof parsed !== "object" || Array.isArray(parsed)`:
   1. **Throws** `new PrototypeError(409, "prototype/.notes.json must be a JSON object")`.
10. Sets `doc` to `parsed`.
11. **If** `doc.v !== 1 || !Array.isArray(doc.notes)`:
   1. **Throws** `new PrototypeError(409, "prototype/.notes.json must have v: 1 and a notes array…`.
12. **If** `doc.notes.length > MAX_NOTES`:
   1. **Throws** `new PrototypeError(409, `prototype/.notes.json exceeds maximum of ${MAX_NOTES} …`.
13. Sets `seen` to `new Set<string>()`.
14. Returns result of: Calls `doc.notes.map((entry) => { const parsedNote = parseStoredNote(entry); if (seen.has(pars…`.

<details>
<summary>Details & Provenance (`prototypes.ts:L495-L531`, status: explained)</summary>

- Raw return type: `PrototypeNote[]`
- Source span: `packages/studio/src/prototypes.ts:495-531` (offsets `16500..18031`, hash `1df52bb070ea`)

</details>

### `nextNoteId` (function)

- **Inputs:** `notes: readonly PrototypeNote[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `used` to `new Set(notes.map((n) => n.id))`.
2. Sets `max` to `0`.
3. **Loops (for-of)** over `const n of notes`:
   1. Stores as `match`: Calls `/^n(\d+)$/.exec(n.id)`.
   2. **If** `match`:
      1. Stores as `value`: Calls `Number.parseInt(match[1], 10)`.
      2. **If** `value > max`:
         1. Mutates state: max = value.
4. Sets `candidate` to `max + 1`.
5. **Loops (while)** over `used.has(`n${candidate}`)`:
   1. Mutates state: Increments `candidate`.
6. Returns ``n${candidate}``.

<details>
<summary>Details & Provenance (`prototypes.ts:L533-L546`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/prototypes.ts:533-546` (offsets `18033..18444`, hash `92ce33fcdbd1`)

</details>

### `listPrototypes` (exported function)

- **Inputs:** `root: string`, `slot: number`, `token: string`
- **Contract (declared/inferred):** Returns `PrototypesSnapshot`

**Execution sequence:**
1. Sets `resolved` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: resolved = resolveProtoDir(root).
   **On failure** (`error (e)`):
      1. Sets `message` to `e instanceof Error ? e.message : String(e)`.
      2. Returns `{ slot, token, exists: false, filesStamp: "invalid", notesStamp: "invalid", files: [], no…`.
3. **If** `!resolved`:
   1. Returns `{ slot, token, exists: false, filesStamp: "missing", notesStamp: "missing", files: [], no…`.
4. Stores as `scanned`: Calls `walkProtoFiles(resolved.realRoot)`.
5. Stores as `stamps`: Calls `stampsFromScan(resolved.realRoot, scanned)`.
6. Stores as `htmlFiles`: Calls `scanned .filter((f) => /\.html?$/i.test(f.rel)) .sort((a, b) => { if (a.rel === "index.…`.
7. Sets `notes` to `[]`.
8. Sets `notesError` to `undefined`.
9. **Runs protected scope** with failure handling:
   1. Mutates state: notes = readNotesStrict(resolved.realRoot).
   **On failure** (`error (e)`):
      1. Mutates state: notesError = e instanceof Error ? e.message : String(e).
10. Sets `counts` to `new Map<string, number>()`.
11. **Loops (for-of)** over `const note of notes`:
   1. Mutates state: Stores `note.file` → `(counts.get(note.file) ?? 0) + 1` in `counts`.
12. Stores as `files`: Calls `htmlFiles.map((f) => ({ file: f.rel, ...prototypeInfo(f.real, f.rel, f.stat), openNotes…`.
13. Returns `{ slot, token, exists: true, filesStamp: stamps.filesStamp, notesStamp: stamps.notesStamp…`.

<details>
<summary>Details & Provenance (`prototypes.ts:L548-L611`, status: explained)</summary>

- Raw return type: `PrototypesSnapshot`
- Source span: `packages/studio/src/prototypes.ts:548-611` (offsets `18446..20184`, hash `7745332af43b`)

</details>

### `mutateProtoNotes` (exported function)

- **Inputs:** `root: string`, `rawBody: unknown`, `slot: number`, `token: string`
- **Contract (declared/inferred):** Returns `ProtoNoteMutationResult`

**Execution sequence:**
1. **If** `rawBody === null || typeof rawBody !== "object" || Array.isArray(rawBody)`:
   1. **Throws** `new PrototypeError(400, "request body must be an object")`.
2. Stores as `resolved`: Calls `resolveProtoDir(root)`.
3. **If** `!resolved`:
   1. **Throws** `new PrototypeError(404, "prototype directory does not exist")`.
4. Sets `{ realRoot }` to `resolved`.
5. Stores as `notesPath`: Calls `path.join(realRoot, NOTES_FILE)`.
6. Stores as `existing`: Calls `readNotesStrict(realRoot)`.
7. Sets `body` to `rawBody`.
8. **If** `body.op === "add"`:
   1. **If** `existing.length >= MAX_NOTES`:
      1. **Throws** `new PrototypeError(400, `maximum of ${MAX_NOTES} notes reached`)`.
   2. Stores as `file`: Calls `parseProtoFile(body.file)`.
   3. **If** `!/\.html?$/i.test(file)`:
      1. **Throws** `new PrototypeError(400, "prototype note file must be an HTML file")`.
   4. Calls `containFile(realRoot, file)`.
   5. Stores as `xy`: Calls `parsePctPoint(body.xy, "xy", 400)`.
   6. Stores as `sel`: Calls `parseOptionalBounded(body.sel, MAX_SEL_LEN, "sel", 400)`.
   7. Stores as `txt`: Calls `parseOptionalBounded(body.txt, MAX_TXT_LEN, "txt", 400)`.
   8. Sets `at` to `body.at === undefined ? undefined : parsePctPoint(body.at, "at", 400)`.
   9. Stores as `vp`: Calls `parseOptionalVp(body.vp, 400)`.
   10. Stores as `note`: Calls `parseNoteText(body.note, 400)`.
   11. Stores as `id`: Calls `nextNoteId(existing)`.
   12. Sets `nextNotes` to `[...existing, canonicalNote({ id, file, xy, sel, txt, at, vp, note })]`.
   13. Calls `writeAtomic(notesPath, serializeNotes(nextNotes))`.
   14. Returns `{ id, snapshot: listPrototypes(root, slot, token) }`.
9. **If** `body.op === "edit"`:
   1. **If** `typeof body.id !== "string" || body.id.trim().length === 0`:
      1. **Throws** `new PrototypeError(400, "note id is required")`.
   2. Stores as `id`: Calls `body.id.trim()`.
   3. Stores as `note`: Calls `parseNoteText(body.note, 400)`.
   4. Stores as `index`: Calls `existing.findIndex((n) => n.id === id)`.
   5. **If** `index < 0`:
      1. **Throws** `new PrototypeError(404, "note not found")`.
   6. Stores as `nextNotes`: Calls `existing.map((entry, idx) => (idx === index ? canonicalNote({ ...entry, note }) : entry…`.
   7. Calls `writeAtomic(notesPath, serializeNotes(nextNotes))`.
   8. Returns `{ id, snapshot: listPrototypes(root, slot, token) }`.
10. **If** `body.op === "delete"`:
   1. **If** `typeof body.id !== "string" || body.id.trim().length === 0`:
      1. **Throws** `new PrototypeError(400, "note id is required")`.
   2. Stores as `id`: Calls `body.id.trim()`.
   3. Stores as `index`: Calls `existing.findIndex((n) => n.id === id)`.
   4. **If** `index < 0`:
      1. **Throws** `new PrototypeError(404, "note not found")`.
   5. Stores as `nextNotes`: Calls `existing.filter((_, idx) => idx !== index)`.
   6. **If** `nextNotes.length === 0`:
      1. Calls `fs.rmSync(notesPath, { force: true })`.
      **Otherwise:**
         1. Calls `writeAtomic(notesPath, serializeNotes(nextNotes))`.
   7. Returns `{ id, snapshot: listPrototypes(root, slot, token) }`.
11. **Throws** `new PrototypeError(400, "invalid prototype note operation")`.

<details>
<summary>Details & Provenance (`prototypes.ts:L613-L677`, status: explained)</summary>

- Raw return type: `ProtoNoteMutationResult`
- Source span: `packages/studio/src/prototypes.ts:613-677` (offsets `20186..23052`, hash `ca5e40cb94c5`)

</details>

### `findLastClosingTagOutsideRaw` (function)

- **Inputs:** `html: string`, `tagName: "body" | "html"`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `tokenRe` to `/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/styl…`.
2. Sets `last` to `-1`.
3. **Loops (for-of)** over `const match of html.matchAll(tokenRe)`:
   1. **If** `match[1]?.toLowerCase() === tagName`:
      1. Mutates state: last = match.index!.
4. Returns `last`.

<details>
<summary>Details & Provenance (`prototypes.ts:L973-L980`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/studio/src/prototypes.ts:973-980` (offsets `34774..35143`, hash `c69d12e6f81c`)

</details>

### `injectBridge` (function)

- **Inputs:** `html: string`, `file: string`, `studioOrigin: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `payload`: Calls `JSON.stringify({ file, studioOrigin }) .replace(/</g, "\\u003c") .replace(/\u2028/g, "\…`.
2. Sets `script` to ``<script data-vs-proto-bridge>${BRIDGE_SOURCE}(${payload});</script>``.
3. Stores as `bodyIdx`: Calls `findLastClosingTagOutsideRaw(html, "body")`.
4. **If** `bodyIdx >= 0`:
   1. Returns ``${html.slice(0, bodyIdx)}${script}${html.slice(bodyIdx)}``.
5. Stores as `htmlIdx`: Calls `findLastClosingTagOutsideRaw(html, "html")`.
6. **If** `htmlIdx >= 0`:
   1. Returns ``${html.slice(0, htmlIdx)}${script}${html.slice(htmlIdx)}``.
7. Returns ``${html}${script}``.

<details>
<summary>Details & Provenance (`prototypes.ts:L982-L997`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/prototypes.ts:982-997` (offsets `35145..35821`, hash `d77754416341`)

</details>

### `resolvePrototypeAsset` (exported function)

- **Inputs:** `root: string`, `rawRelPath: string`, `studioOrigin: string`
- **Contract (declared/inferred):** Returns `PrototypeAsset`

**Execution sequence:**
1. Stores as `relPath`: Calls `parseProtoFile(rawRelPath)`.
2. Stores as `resolved`: Calls `resolveProtoDir(root)`.
3. **If** `!resolved`:
   1. **Throws** `new PrototypeError(404, "prototype directory does not exist")`.
4. Stores as `realFile`: Calls `containFile(resolved.realRoot, relPath)`.
5. Stores as `ext`: Calls `path.posix.extname(relPath).toLowerCase()`.
6. Sets `contentType` to `MIME_TYPES[ext] ?? "application/octet-stream"`.
7. Sets `isHtml` to `ext === ".html" || ext === ".htm"`.
8. **If** `!isHtml`:
   1. Returns `{ body: fs.readFileSync(realFile), contentType, isHtml: false }`.
9. Stores as `html`: Calls `fs.readFileSync(realFile, "utf8")`.
10. Returns `{ body: Buffer.from(injectBridge(html, relPath, studioOrigin), "utf8"), contentType, isHt…`.

<details>
<summary>Details & Provenance (`prototypes.ts:L999-L1014`, status: explained)</summary>

- Raw return type: `PrototypeAsset`
- Source span: `packages/studio/src/prototypes.ts:999-1014` (offsets `35823..36615`, hash `4152a863f760`)

</details>
