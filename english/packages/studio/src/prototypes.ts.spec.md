# prototypes.ts

*Source: [packages/studio/src/prototypes.ts](../../../../packages/studio/src/prototypes.ts) · TypeScript · rev `5b6e13d0eab8`*

## Types & Contracts

- **`PrototypeStamps`** *(interface)* — readonly `combined: string`, readonly `filesStamp: string`, readonly `notesStamp: string` · [prototypes.ts:54–58](../../../../packages/studio/src/prototypes.ts#L54-L58)
- **`PrototypeAsset`** *(interface)* — readonly `body: Uint8Array`, readonly `contentType: string`, readonly `isHtml: boolean` · [prototypes.ts:60–64](../../../../packages/studio/src/prototypes.ts#L60-L64)
- **`PrototypeError`** *(class)* — extends Error · [prototypes.ts:66–74](../../../../packages/studio/src/prototypes.ts#L66-L74)
- **`ScannedFile`** *(interface)* — readonly `rel: string`, readonly `real: string`, readonly `stat: fs.BigIntStats` · [prototypes.ts:179–183](../../../../packages/studio/src/prototypes.ts#L179-L183)

## Behavior

### `PROTO_NOTES_MAX_BYTES`

*Returns `number`.*

Sets `PROTO_NOTES_MAX_BYTES` to `32 * 1024`.

*Source: [prototypes.ts:22](../../../../packages/studio/src/prototypes.ts#L22)*

### `shortHash(text)`

*Takes `text` (`string`); returns `string`.*

Returns the result of `createHash("sha256").update(text).digest("hex").slice(0, 12)`.

*Source: [prototypes.ts:76–78](../../../../packages/studio/src/prototypes.ts#L76-L78)*

### `round1(value)`

*Takes `value` (`number`); returns `number`.*

Returns `Math.round(value * 10) / 10`.

*Source: [prototypes.ts:80–82](../../../../packages/studio/src/prototypes.ts#L80-L82)*

### `parseProtoFile(raw)`

*Takes `raw`; returns `string`.*

- Throws `PrototypeError` (`400, "invalid prototype file path"`) if `raw` is not a string or `raw` is empty.
- Throws `PrototypeError` (`400, "invalid prototype file path"`) if `raw.includes("\0")` or `raw.includes("\\")` or `raw` starts with `"/"` or `raw` ends with `"/"`.
- Calls `raw.split("/")` (as `segments`).
- **For each `segment` in `segments`:**
  - Throws `PrototypeError` (`400, "invalid prototype file path"`) if `segment` is empty or `segment` is "." or `segment` is ".." or `segment` starts with `"."`.
- Returns the result of `segments.join("/")`.

*Source: [prototypes.ts:84–98](../../../../packages/studio/src/prototypes.ts#L84-L98)*

### `resolveProtoDir(root)`

*Takes `root` (`string`); returns `{ protoDir: string; realRoot: string; } | undefined`.*

- Calls `path.join(root, PROTO_DIR)` (as `protoDir`).
- Calls `fs.lstatSync(protoDir, { throwIfNoEntry: false })` (as `stat`).
- Returns `undefined` if `stat` is missing or false.
- Throws `PrototypeError` if `stat.isSymbolicLink()`.
- Throws `PrototypeError` (`403, "prototype path is not a directory"`) if `!stat.isDirectory()`.
- Returns `{ protoDir, realRoot: fs.realpathSync(protoDir) }`.

*Source: [prototypes.ts:100–111](../../../../packages/studio/src/prototypes.ts#L100-L111)*

### `containFile(realRoot, relPosix)`

*Takes `realRoot` (`string`) and `relPosix` (`string`); returns `string`.*

- Calls `relPosix.split("/")` (as `segments`).
- Sets `current` to `realRoot`.
- **For let i = 0; i < segments.length - 1; i++:**
  - Updates `current = path.join(current, segments[i])`.
  - Calls `fs.lstatSync(current, { throwIfNoEntry: false })` (as `dirStat`).
  - Throws `PrototypeError` (`404, "prototype file not found"`) if `dirStat` is missing or false.
  - Throws `PrototypeError` (`403, "prototype path is not accessible"`) if `dirStat.isSymbolicLink()` or `!dirStat.isDirectory()`.
- Calls `path.join(current, segments[segments.length - 1])` (as `candidate`).
- Calls `fs.lstatSync(candidate, { throwIfNoEntry: false })` (as `stat`).
- Throws `PrototypeError` (`404, "prototype file not found"`) if `stat` is missing or false.
- Throws `PrototypeError` (`403, "prototype file is not accessible"`) if `stat.isSymbolicLink()` or `!stat.isFile()`.
- Calls `fs.realpathSync(candidate)` (as `realFile`).
- Throws `PrototypeError` (`403, "prototype path escapes prototype/"`) if `realFile` does not start with `realRoot + path.sep`.
- Returns `realFile`.

*Source: [prototypes.ts:113–135](../../../../packages/studio/src/prototypes.ts#L113-L135)*

### `decodeHtmlEntities(text)`

*Takes `text` (`string`); returns `string`.*

Returns the result of `text.replace(/&(?:#(\d+)|#x([0-9a-fA-F]+)|([a-zA-Z]+));/g, (full, dec, hex, named) => {…`.

*Source: [prototypes.ts:137–150](../../../../packages/studio/src/prototypes.ts#L137-L150)*

### `readPrefixUtf8(realFile, maxBytes)`

*Takes `realFile` (`string`) and `maxBytes` (`number`); returns `string`.*

- Calls `fs.openSync(realFile, "r")` (as `fd`).
- **Runs with guaranteed cleanup:**
  - Calls `Buffer.allocUnsafe(maxBytes)` (as `buffer`).
  - Calls `fs.readSync(fd, buffer, 0, maxBytes, 0)` (as `bytesRead`).
  - Returns the result of `buffer.subarray(0, bytesRead).toString("utf8")`.
  **Always afterwards:** calls `fs.closeSync(fd)`.

*Source: [prototypes.ts:152–161](../../../../packages/studio/src/prototypes.ts#L152-L161)*

### `extractTitle(realFile, relPosix)`

*Takes `realFile` (`string`) and `relPosix` (`string`); returns `string`.*

- Calls `path.posix.basename(relPosix, path.posix.extname(relPosix))` (as `fallback`).
- **Tries the following:**
  - Calls `readPrefixUtf8(realFile, TITLE_SCAN_BYTES)` (as `chunk`).
  - Calls `/<title\b[^>]*>/i.exec(chunk)` (as `openMatch`).
  - Returns `fallback` if `openMatch` is missing or false.
  - Sets `start` to `openMatch.index + openMatch[0].length`.
  - Calls `chunk.slice(start).search(/<\/title\s*>/i)` (as `closeRel`).
  - Returns `fallback` if `closeRel` is below `0`.
  - Calls `Array.from(decodeHtmlEntities(chunk.slice(start, start + closeRel)).replace(/\s+/g, " "…` (as `cleaned`).
  - Returns `cleaned || fallback`.
  **On failure:**
    - Returns `fallback`.

*Source: [prototypes.ts:163–177](../../../../packages/studio/src/prototypes.ts#L163-L177)*

### `walkProtoFiles(realRoot)`

*Takes `realRoot` (`string`); returns `ScannedFile[]`.*

- Sets `found` to `[]`.
- Sets `visit` to `(dir: string, prefix: string) => { const entries = fs.readdirSync(dir, { withFileTy…`.
- Calls `visit(realRoot, "")`.
- Calls `found.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0))`.
- Returns `found`.

*Source: [prototypes.ts:185–209](../../../../packages/studio/src/prototypes.ts#L185-L209)*

### `makeProtoToken()`

*Returns `string`.*

Returns the result of `randomBytes(16).toString("hex")`.

*Source: [prototypes.ts:212–214](../../../../packages/studio/src/prototypes.ts#L212-L214)*

### `matchesProtoToken(candidate, expected)`

*Takes `candidate` (`string`) and `expected` (`string`); returns `boolean`.*

Calls `Buffer.from(candidate, "utf8")` (as `a`), calls `Buffer.from(expected, "utf8")` (as `b`), and returns `a.byteLength === b.byteLength && timingSafeEqual(a, b)`.

*Source: [prototypes.ts:217–221](../../../../packages/studio/src/prototypes.ts#L217-L221)*

### `prototypeInfo(realFile, relPosix, stat)`

*Takes `realFile` (`string`), `relPosix` (`string`), and `stat` (`fs.BigIntStats`); returns `Pick<PrototypeFile, "stories" | "title">`.*

- Sets `stamp` to ``${stat.ino}\0${stat.mtimeNs}\0${stat.ctimeNs}\0${stat.size}``.
- Calls `titleCache.get(realFile)` (as `hit`).
- Returns `hit.info` if `hit` and `hit.stamp` is `stamp`.
- Calls `extractTitle(realFile, relPosix)` (as `title`).
- Sets `markup` to `{ bindings: [], errors: [] }`.
- Calls `fs.readFileSync(realFile, "utf8")` (as `html`).
- If `/data-story/i.test(html)`, calls `htmlBindings(relPosix, html, markup)`.
- Sets `stories` to `[...new Set(markup.bindings.map((link) => link.id).filter(Boolean))]`.
- Sets `info` to `{ title, ...(stories.length ? { stories } : {}) }`.
- **If** `titleCache.size` is at least `TITLE_CACHE_LIMIT`:
  - Sets `oldest` to `titleCache.keys().next().value`.
  - If `oldest` is present, removes `oldest` from `titleCache`.
- Saves `realFile` in `titleCache`.
- Returns `info`.

*Source: [prototypes.ts:226–242](../../../../packages/studio/src/prototypes.ts#L226-L242)*

### `stampsFromScan(realRoot, files)`

*Takes `realRoot` (`string`) and `files` (`readonly ScannedFile[]`); returns `PrototypeStamps`.*

- Calls `shortHash( files.map((f) => `${f.rel}\0${f.stat.ino}\0${f.stat.mtimeNs}\0${f.stat.ctime…` (as `filesStamp`).
- Calls `path.join(realRoot, NOTES_FILE)` (as `notesPath`).
- Calls `fs.lstatSync(notesPath, { bigint: true, throwIfNoEntry: false })` (as `noteStat`).
- Sets `notesStamp` to `"absent"` when `noteStat` is missing or false, otherwise `noteStat.isSymbolicLink() || !noteStat.isFile() ? "invalid" …`.
- Returns `{ combined: shortHash(`${filesStamp}\0${notesStamp}`), filesStamp, notesStamp }`.

*Source: [prototypes.ts:244–256](../../../../packages/studio/src/prototypes.ts#L244-L256)*

### `prototypeStamps(root)`

*Takes `root` (`string`); returns `PrototypeStamps`.*

- Sets `resolved` to `undefined`.
- Tries to updates `resolved = resolveProtoDir(root)`; if that fails, returns `{ combined: "invalid", filesStamp: "invalid", notesStamp: "invalid" }`.
- Returns `{ combined: "missing", filesStamp: "missing", notesStamp: "missing" }` if `resolved` is missing or false.
- Returns the result of `stampsFromScan(resolved.realRoot, walkProtoFiles(resolved.realRoot))`.

*Source: [prototypes.ts:258–269](../../../../packages/studio/src/prototypes.ts#L258-L269)*

### `collectProtoDirs(realRoot)`

*Takes `realRoot` (`string`); returns `string[]`.*

Sets `dirs` to `[realRoot]`, sets `walk` to `(dir: string) => { let entries: fs.Dirent[]; try { entries = fs.readdirSync(dir, { …`, calls `walk(realRoot)`, and returns `dirs`.

*Source: [prototypes.ts:271–297](../../../../packages/studio/src/prototypes.ts#L271-L297)*

### `watchPrototypeTree(root, onChange)`

*Takes `root` (`string`) and `onChange` (`() => void`); returns `{ close(): void; }`.*

- Sets `watchers` to `new Map<string, fs.FSWatcher>()`.
- Sets `parentWatch` to `undefined`.
- Sets `pollTimer` to `undefined`.
- Sets `closed` to `false`.
- Sets `lastStamp` to `prototypeStamps(root).combined`.
- Sets `checkChanged` to `() => { if (closed) return; syncWatchers(); const next = prototypeStamps(root).comb…`.
- Sets `closeDirWatchers` to `() => { for (const w of watchers.values()) { try { w.close(); } catch { continue; }…`.
- Sets `syncWatchers` to `() => { if (closed) return; let resolved: { protoDir: string; realRoot: string } | …`.
- **Tries the following:**
  - Updates `parentWatch = fs.watch(root, { recursive: false, persistent: false }, (_e…`.
  - Calls `parentWatch.on("error", () => { parentWatch?.close(); parentWatch = undefined; })`.
  **On failure:**
    - Updates `parentWatch = undefined`.
- Calls `syncWatchers()`.
- **`close()`:**
  - Updates `closed = true`.
  - **If** `pollTimer`:
    - Calls `clearInterval(pollTimer)`.
    - Updates `pollTimer = undefined`.
  - Closes `parentWatch`.
  - Updates `parentWatch = undefined`.
  - Calls `closeDirWatchers()`.

*Source: [prototypes.ts:300–395](../../../../packages/studio/src/prototypes.ts#L300-L395)*

### `parsePctPoint(raw, field, status)`

*Takes `raw`, `field` (`string`), and `status` (`number`); returns `PctPoint`.*

- Throws `PrototypeError` (`status, `${field} must be a [x, y] pair``) if `!Array.isArray(raw)` or `raw.length` is not `2`.
- Sets `[x, y]` to `raw`.
- Throws `PrototypeError` if `x` is not a number or `y` is not a number or `x` is not finite or `y` is not finite.
- Throws `PrototypeError` if `x` is below `0` or `x` exceeds `100` or `y` is below `0` or `y` exceeds `100`.
- Returns `[round1(x), round1(y)]`.

*Source: [prototypes.ts:397–409](../../../../packages/studio/src/prototypes.ts#L397-L409)*

### `parseNoteText(raw, status)`

*Takes `raw` and `status` (`number`); returns `string`.*

Throws `PrototypeError` (`status, "note must be a string"`) if `raw` is not a string, calls `raw.trim()` (as `trimmed`), throws `PrototypeError` if `trimmed.length` is below `1` or `trimmed.length` exceeds `MAX_NOTE_LEN`, and returns `trimmed`.

*Source: [prototypes.ts:411–420](../../../../packages/studio/src/prototypes.ts#L411-L420)*

### `parseOptionalBounded(raw, maxLen, field, status)`

*Takes `raw`, `maxLen` (`number`), `field` (`string`), and `status` (`number`); returns `string | undefined`.*

- Returns `undefined` if `raw` is missing.
- Throws `PrototypeError` (`status, `${field} must be a string``) if `raw` is not a string.
- Calls `raw.trim()` (as `trimmed`).
- Returns `undefined` if `trimmed` is empty.
- Throws `PrototypeError` if `trimmed.length` exceeds `maxLen`.
- Returns `trimmed`.

*Source: [prototypes.ts:422–433](../../../../packages/studio/src/prototypes.ts#L422-L433)*

### `parseOptionalVp(raw, status)`

*Takes `raw` and `status` (`number`); returns `"m" | undefined`.*

Returns `undefined` if `raw` is missing, throws `PrototypeError` (`status, "vp must be 'm'"`) if `raw` is not "m", and returns `"m"`.

*Source: [prototypes.ts:435–441](../../../../packages/studio/src/prototypes.ts#L435-L441)*

### `canonicalNote(note)`

*Takes `note` (`PrototypeNote`); returns `PrototypeNote`.*

Returns `{ id: note.id, file: note.file, ...(note.sel !== undefined ? { sel: note.sel } : {}), ...…`.

*Source: [prototypes.ts:443–454](../../../../packages/studio/src/prototypes.ts#L443-L454)*

### `serializeNotes(notes)`

*Takes `notes` (`readonly PrototypeNote[]`); returns `string`.*

Returns `'{\n "v": 1,\n "notes": []\n}\n'` if `notes` is empty, calls `notes.map((entry) => ` ${JSON.stringify(canonicalNote(entry))}`)` (as `lines`), and returns ``{\n "v": 1,\n "notes": [\n${lines.join(",\n")}\n ]\n}\n``.

*Source: [prototypes.ts:456–460](../../../../packages/studio/src/prototypes.ts#L456-L460)*

### `writeAtomic(file, text)`

*Takes `file` (`string`) and `text` (`string`).*

- Sets `temporary` to ``${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp``.
- **Runs with guaranteed cleanup:**
  - Calls `fs.writeFileSync(temporary, text, "utf8")`.
  - Calls `fs.renameSync(temporary, file)`.
  **Always afterwards:** calls `fs.rmSync(temporary, { force: true })`.

*Source: [prototypes.ts:462–470](../../../../packages/studio/src/prototypes.ts#L462-L470)*

### `parseStoredNote(raw)`

*Takes `raw`; returns `PrototypeNote`.*

- Throws `PrototypeError` if `raw` is null or `raw` is not an object or `Array.isArray(raw)`.
- Sets `rec` to `raw`.
- Throws `PrototypeError` if `rec.id` is not a string or `rec.id.trim().length` is `0`.
- Sets `file` to `undefined`.
- Tries to updates `file = parseProtoFile(rec.file)`; if that fails, throws `PrototypeError`.
- Calls `parsePctPoint(rec.xy, "xy", 409)` (as `xy`).
- Calls `parseOptionalBounded(rec.sel, MAX_SEL_LEN, "sel", 409)` (as `sel`).
- Calls `parseOptionalBounded(rec.txt, MAX_TXT_LEN, "txt", 409)` (as `txt`).
- Sets `at` to `undefined` when `rec.at` is missing, otherwise `parsePctPoint(rec.at, "at", 409)`.
- Calls `parseOptionalVp(rec.vp, 409)` (as `vp`).
- Calls `parseNoteText(rec.note, 409)` (as `note`).
- Returns the result of `canonicalNote({ id: rec.id.trim(), file, xy, sel, txt, at, vp, note })`.

*Source: [prototypes.ts:472–493](../../../../packages/studio/src/prototypes.ts#L472-L493)*

### `readNotesStrict(realRoot)`

*Takes `realRoot` (`string`); returns `PrototypeNote[]`.*

- Calls `path.join(realRoot, NOTES_FILE)` (as `notesPath`).
- Calls `fs.lstatSync(notesPath, { throwIfNoEntry: false })` (as `stat`).
- Returns `[]` if `stat` is missing or false.
- Throws `PrototypeError` if `stat.isSymbolicLink()` or `!stat.isFile()`.
- Calls `fs.realpathSync(notesPath)` (as `realNotes`).
- Throws `PrototypeError` if `realNotes` does not start with `realRoot + path.sep`.
- Sets `parsed` to `undefined`.
- Tries to updates `parsed = JSON.parse(fs.readFileSync(realNotes, "utf8"))`; if that fails, throws `PrototypeError`.
- Throws `PrototypeError` if `parsed` is null or `parsed` is not an object or `Array.isArray(parsed)`.
- Sets `doc` to `parsed`.
- Throws `PrototypeError` if `doc.v` is not `1` or `!Array.isArray(doc.notes)`.
- Throws `PrototypeError` if `doc.notes.length` exceeds `MAX_NOTES`.
- Sets `seen` to `new Set<string>()`.
- Returns the result of `doc.notes.map((entry) => { const parsedNote = parseStoredNote(entry); if (seen.has(pars…`.

*Source: [prototypes.ts:495–531](../../../../packages/studio/src/prototypes.ts#L495-L531)*

### `nextNoteId(notes)`

*Takes `notes` (`readonly PrototypeNote[]`); returns `string`.*

- Sets `used` to `new Set(notes.map((n) => n.id))`.
- Sets `max` to `0`.
- **For each `n` in `notes`:**
  - Calls `/^n(\d+)$/.exec(n.id)` (as `match`).
  - **If** `match`:
    - Calls `Number.parseInt(match[1], 10)` (as `value`).
    - If `value` exceeds `max`, updates `max = value`.
- Sets `candidate` to `max + 1`.
- **For used.has(`n${candidate}`):**
  - Increments `candidate`.
- Returns ``n${candidate}``.

*Source: [prototypes.ts:533–546](../../../../packages/studio/src/prototypes.ts#L533-L546)*

### `listPrototypes(root, slot, token?)`

*Takes `root` (`string`), `slot` (`number`), and optional `token` (`string`); returns `PrototypesSnapshot`.*

- Sets `resolved` to `undefined`.
- **Tries the following:**
  - Updates `resolved = resolveProtoDir(root)`.
  **If `error (e)` occurs:**
    - Sets `message` to `e.message` when `e instanceof Error`, otherwise `String(e)`.
    - Returns `{ slot, token, exists: false, filesStamp: "invalid", notesStamp: "invalid", files: [], no…`.
- Returns `{ slot, token, exists: false, filesStamp: "missing", notesStamp: "missing", files: [], no…` if `resolved` is missing or false.
- Calls `walkProtoFiles(resolved.realRoot)` (as `scanned`).
- Calls `stampsFromScan(resolved.realRoot, scanned)` (as `stamps`).
- Calls `scanned .filter((f) => /\.html?$/i.test(f.rel)) .sort((a, b) => { if (a.rel === "index.…` (as `htmlFiles`).
- Sets `notes` to `[]`.
- Sets `notesError` to `undefined`.
- Tries to updates `notes = readNotesStrict(resolved.realRoot)`; if that fails, updates `notesError = e instanceof Error ? e.message : String(e)`.
- Sets `counts` to `new Map<string, number>()`.
- **For each `note` in `notes`:**
  - Saves `note.file` in `counts`.
- Calls `htmlFiles.map((f) => ({ file: f.rel, ...prototypeInfo(f.real, f.rel, f.stat), openNotes…` (as `files`).
- Returns `{ slot, token, exists: true, filesStamp: stamps.filesStamp, notesStamp: stamps.notesStamp…`.

*Source: [prototypes.ts:548–611](../../../../packages/studio/src/prototypes.ts#L548-L611)*

### `mutateProtoNotes(root, rawBody, slot, token?)`

*Takes `root` (`string`), `rawBody`, `slot` (`number`), and optional `token` (`string`); returns `ProtoNoteMutationResult`.*

- Throws `PrototypeError` (`400, "request body must be an object"`) if `rawBody` is null or `rawBody` is not an object or `Array.isArray(rawBody)`.
- Calls `resolveProtoDir(root)` (as `resolved`).
- Throws `PrototypeError` (`404, "prototype directory does not exist"`) if `resolved` is missing or false.
- Sets `{ realRoot }` to `resolved`.
- Calls `path.join(realRoot, NOTES_FILE)` (as `notesPath`).
- Calls `readNotesStrict(realRoot)` (as `existing`).
- Sets `body` to `rawBody`.
- **If** `body.op` is "add":
  - Throws `PrototypeError` if `existing.length` is at least `MAX_NOTES`.
  - Calls `parseProtoFile(body.file)` (as `file`).
  - Throws `PrototypeError` if `!/\.html?$/i.test(file)`.
  - Calls `containFile(realRoot, file)`.
  - Calls `parsePctPoint(body.xy, "xy", 400)` (as `xy`).
  - Calls `parseOptionalBounded(body.sel, MAX_SEL_LEN, "sel", 400)` (as `sel`).
  - Calls `parseOptionalBounded(body.txt, MAX_TXT_LEN, "txt", 400)` (as `txt`).
  - Sets `at` to `undefined` when `body.at` is missing, otherwise `parsePctPoint(body.at, "at", 400)`.
  - Calls `parseOptionalVp(body.vp, 400)` (as `vp`).
  - Calls `parseNoteText(body.note, 400)` (as `note`).
  - Calls `nextNoteId(existing)` (as `id`).
  - Sets `nextNotes` to `[...existing, canonicalNote({ id, file, xy, sel, txt, at, vp, note })]`.
  - Calls `writeAtomic(notesPath, serializeNotes(nextNotes))`.
  - Returns `{ id, snapshot: listPrototypes(root, slot, token) }`.
- **If** `body.op` is "edit":
  - Throws `PrototypeError` (`400, "note id is required"`) if `body.id` is not a string or `body.id.trim().length` is `0`.
  - Calls `body.id.trim()` (as `id`).
  - Calls `parseNoteText(body.note, 400)` (as `note`).
  - Finds the index in `existing` ((n) => n.id === id) (as `index`).
  - Throws `PrototypeError` (`404, "note not found"`) if `index` is below `0`.
  - Calls `existing.map((entry, idx) => (idx === index ? canonicalNote({ ...entry, note }) : entry…` (as `nextNotes`).
  - Calls `writeAtomic(notesPath, serializeNotes(nextNotes))`.
  - Returns `{ id, snapshot: listPrototypes(root, slot, token) }`.
- **If** `body.op` is "delete":
  - Throws `PrototypeError` (`400, "note id is required"`) if `body.id` is not a string or `body.id.trim().length` is `0`.
  - Calls `body.id.trim()` (as `id`).
  - Finds the index in `existing` ((n) => n.id === id) (as `index`).
  - Throws `PrototypeError` (`404, "note not found"`) if `index` is below `0`.
  - Calls `existing.filter((_, idx) => idx !== index)` (as `nextNotes`).
  - **If** `nextNotes` is empty:
    - Calls `fs.rmSync(notesPath, { force: true })`.
  - **Otherwise:**
    - Calls `writeAtomic(notesPath, serializeNotes(nextNotes))`.
  - Returns `{ id, snapshot: listPrototypes(root, slot, token) }`.
- Throws `PrototypeError` (`400, "invalid prototype note operation"`).

*Source: [prototypes.ts:613–677](../../../../packages/studio/src/prototypes.ts#L613-L677)*

### `findLastClosingTagOutsideRaw(html, tagName)`

*Takes `html` (`string`) and `tagName` (`"body" | "html"`); returns `number`.*

- Sets `tokenRe` to `/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/styl…`.
- Sets `last` to `-1`.
- **For each `match` in `html.matchAll(tokenRe)`:**
  - If `match[1]?.toLowerCase()` is `tagName`, updates `last = match.index!`.
- Returns `last`.

*Source: [prototypes.ts:973–980](../../../../packages/studio/src/prototypes.ts#L973-L980)*

### `injectBridge(html, file, studioOrigin)`

*Takes `html` (`string`), `file` (`string`), and `studioOrigin` (`string`); returns `string`.*

- Calls `JSON.stringify({ file, studioOrigin }) .replace(/</g, "\\u003c") .replace(/\u2028/g, "\…` (as `payload`).
- Sets `script` to ``<script data-vs-proto-bridge>${BRIDGE_SOURCE}(${payload});</script>``.
- Calls `findLastClosingTagOutsideRaw(html, "body")` (as `bodyIdx`).
- Returns ``${html.slice(0, bodyIdx)}${script}${html.slice(bodyIdx)}`` if `bodyIdx` is at least `0`.
- Calls `findLastClosingTagOutsideRaw(html, "html")` (as `htmlIdx`).
- Returns ``${html.slice(0, htmlIdx)}${script}${html.slice(htmlIdx)}`` if `htmlIdx` is at least `0`.
- Returns ``${html}${script}``.

*Source: [prototypes.ts:982–997](../../../../packages/studio/src/prototypes.ts#L982-L997)*

### `resolvePrototypeAsset(root, rawRelPath, studioOrigin)`

*Takes `root` (`string`), `rawRelPath` (`string`), and `studioOrigin` (`string`); returns `PrototypeAsset`.*

- Calls `parseProtoFile(rawRelPath)` (as `relPath`).
- Calls `resolveProtoDir(root)` (as `resolved`).
- Throws `PrototypeError` (`404, "prototype directory does not exist"`) if `resolved` is missing or false.
- Calls `containFile(resolved.realRoot, relPath)` (as `realFile`).
- Calls `path.posix.extname(relPath).toLowerCase()` (as `ext`).
- Sets `contentType` to `MIME_TYPES[ext] ?? "application/octet-stream"`.
- Sets `isHtml` to `ext === ".html" || ext === ".htm"`.
- Returns `{ body: fs.readFileSync(realFile), contentType, isHtml: false }` if `isHtml` is missing or false.
- Calls `fs.readFileSync(realFile, "utf8")` (as `html`).
- Returns `{ body: Buffer.from(injectBridge(html, relPath, studioOrigin), "utf8"), contentType, isHt…`.

*Source: [prototypes.ts:999–1014](../../../../packages/studio/src/prototypes.ts#L999-L1014)*
