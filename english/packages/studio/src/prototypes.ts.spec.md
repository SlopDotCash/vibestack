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

Sets the prototype notes maximum bytes (`PROTO_NOTES_MAX_BYTES`) to 32 KB.

*Source: [prototypes.ts:22](../../../../packages/studio/src/prototypes.ts#L22)*

### `shortHash(text)`

*Takes `text` (`string`); returns `string`.*

Delegates to `createHash("sha256").update(text).digest("hex").slice(0, 12)`.

*Source: [prototypes.ts:76–78](../../../../packages/studio/src/prototypes.ts#L76-L78)*

### `round1(value)`

*Takes `value` (`number`); returns `number`.*

Returns `Math.round(value * 10) / 10`.

*Source: [prototypes.ts:80–82](../../../../packages/studio/src/prototypes.ts#L80-L82)*

### `parseProtoFile(raw)`

*Takes `raw`; returns `string`.*

- Throws `PrototypeError` (`400, "invalid prototype file path"`) if the raw is not a string or the raw is empty.
- Throws `PrototypeError` (`400, "invalid prototype file path"`) if `raw.includes("\0")` or `raw.includes("\\")` or the raw starts with "/" or the raw ends with "/".
- Calls `raw.split("/")`.
- Walks through each segment in the segments:
  - Throws `PrototypeError` (`400, "invalid prototype file path"`) if the segment is empty or the segment is "." or the segment is ".." or the segment starts with ".".
- Delegates to `segments.join("/")`.

*Source: [prototypes.ts:84–98](../../../../packages/studio/src/prototypes.ts#L84-L98)*

### `resolveProtoDir(root)`

*Takes `root` (`string`); returns `{ protoDir: string; realRoot: string; } | undefined`.*

- Calls `path.join(root, PROTO_DIR)`.
- Calls `fs.lstatSync(protoDir, { throwIfNoEntry: false })`.
- Returns nothing (`undefined`) if the stat is missing.
- Throws `PrototypeError` if `stat.isSymbolicLink()`.
- Throws `PrototypeError` if `!stat.isDirectory()`.
- Returns `{ protoDir, realRoot: fs.realpathSync(protoDir) }`.

*Source: [prototypes.ts:100–111](../../../../packages/studio/src/prototypes.ts#L100-L111)*

### `containFile(realRoot, relPosix)`

*Takes `realRoot` (`string`) and `relPosix` (`string`); returns `string`.*

- Calls `relPosix.split("/")`.
- Sets the current to the real root.
- For let i = 0; i < segments.length - 1; i++:
  - Updates the current to `path.join(current, segments[i])`.
  - Calls `fs.lstatSync(current, { throwIfNoEntry: false })`.
  - Throws `PrototypeError` (`404, "prototype file not found"`) if the directory stat is missing.
  - Throws `PrototypeError` if `dirStat.isSymbolicLink()` or `!dirStat.isDirectory()`.
- Calls `path.join(current, segments[segments.length - 1])`.
- Calls `fs.lstatSync(candidate, { throwIfNoEntry: false })`.
- Throws `PrototypeError` (`404, "prototype file not found"`) if the stat is missing.
- Throws `PrototypeError` if `stat.isSymbolicLink()` or `!stat.isFile()`.
- Calls `fs.realpathSync(candidate)`.
- Throws `PrototypeError` if the real file does not start with realRoot + path.sep.
- Returns the real file.

*Source: [prototypes.ts:113–135](../../../../packages/studio/src/prototypes.ts#L113-L135)*

### `decodeHtmlEntities(text)`

*Takes `text` (`string`); returns `string`.*

Delegates to `text.replace(/&(?:#(\d+)|#x([0-9a-fA-F]+)|([a-zA-Z]+));/g, (full, dec, hex, named) => {…`.

*Source: [prototypes.ts:137–150](../../../../packages/studio/src/prototypes.ts#L137-L150)*

### `readPrefixUtf8(realFile, maxBytes)`

*Takes `realFile` (`string`) and `maxBytes` (`number`); returns `string`.*

- Calls `fs.openSync(realFile, "r")`.
- Runs with guaranteed cleanup:
  - Calls `Buffer.allocUnsafe(maxBytes)`.
  - Calls `fs.readSync(fd, buffer, 0, maxBytes, 0)`.
  - Delegates to `buffer.subarray(0, bytesRead).toString("utf8")`.
  Always afterwards: calls `fs.closeSync(fd)`.

*Source: [prototypes.ts:152–161](../../../../packages/studio/src/prototypes.ts#L152-L161)*

### `extractTitle(realFile, relPosix)`

*Takes `realFile` (`string`) and `relPosix` (`string`); returns `string`.*

- Calls `path.posix.basename(relPosix, path.posix.extname(relPosix))`.
- Tries the following:
  - Calls `readPrefixUtf8(realFile, TITLE_SCAN_BYTES)`.
  - Calls `/<title\b[^>]*>/i.exec(chunk)`.
  - Returns the fallback if the open match is missing.
  - Sets the start to `openMatch.index + openMatch[0].length`.
  - Calls `chunk.slice(start).search(/<\/title\s*>/i)`.
  - Returns the fallback if the close direction is below 0.
  - Calls `Array.from(decodeHtmlEntities(chunk.slice(start, start + closeRel)).replace(/\s+/g, " "…`.
  - Returns whether the cleaned exists or the fallback exists.
  On failure:
    - Returns the fallback.

*Source: [prototypes.ts:163–177](../../../../packages/studio/src/prototypes.ts#L163-L177)*

### `walkProtoFiles(realRoot)`

*Takes `realRoot` (`string`); returns `ScannedFile[]`.*

- Sets the found to an empty list.
- Sets the visit to `(dir: string, prefix: string) => { const entries = fs.readdirSync(dir, { withFileTy…`.
- Calls `visit(realRoot, "")`.
- Calls `found.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0))`.
- Returns the found.

*Source: [prototypes.ts:185–209](../../../../packages/studio/src/prototypes.ts#L185-L209)*

### `makeProtoToken()`

*Returns `string`.*

Delegates to `randomBytes(16).toString("hex")`.

*Source: [prototypes.ts:212–214](../../../../packages/studio/src/prototypes.ts#L212-L214)*

### `matchesProtoToken(candidate, expected)`

*Takes `candidate` (`string`) and `expected` (`string`); returns `boolean`.*

Calls `Buffer.from(candidate, "utf8")`, calls `Buffer.from(expected, "utf8")`, and returns whether the a's byte length is the b's byte length and `timingSafeEqual(a, b)`.

*Source: [prototypes.ts:217–221](../../../../packages/studio/src/prototypes.ts#L217-L221)*

### `prototypeInfo(realFile, relPosix, stat)`

*Takes `realFile` (`string`), `relPosix` (`string`), and `stat` (`fs.BigIntStats`); returns `Pick<PrototypeFile, "stories" | "title">`.*

- Sets the stamp to ``${stat.ino}\0${stat.mtimeNs}\0${stat.ctimeNs}\0${stat.size}``.
- Looks up the real file in the title cache.
- Returns the hit's info if the hit exists and the hit's stamp is the stamp.
- Calls `extractTitle(realFile, relPosix)`.
- Sets the markup to `{ bindings: [], errors: [] }`.
- Calls `fs.readFileSync(realFile, "utf8")`.
- If `/data-story/i.test(html)`, calls `htmlBindings(relPosix, html, markup)`.
- Sets the stories to `[...new Set(markup.bindings.map((link) => link.id).filter(Boolean))]`.
- Sets the info to `{ title, ...(stories.length ? { stories } : {}) }`.
- When the title cache's size is at least the title cache limit (`TITLE_CACHE_LIMIT`):
  - Sets the oldest to `titleCache.keys().next().value`.
  - If the oldest is present, removes the oldest from the title cache.
- Saves the real file in the title cache.
- Returns the info.

*Source: [prototypes.ts:226–242](../../../../packages/studio/src/prototypes.ts#L226-L242)*

### `stampsFromScan(realRoot, files)`

*Takes `realRoot` (`string`) and `files` (`readonly ScannedFile[]`); returns `PrototypeStamps`.*

- Calls `shortHash( files.map((f) => `${f.rel}\0${f.stat.ino}\0${f.stat.mtimeNs}\0${f.stat.ctime…`.
- Calls `path.join(realRoot, NOTES_FILE)`.
- Calls `fs.lstatSync(notesPath, { bigint: true, throwIfNoEntry: false })`.
- Sets the notes stamp to "absent" when the note stat is missing, otherwise whether `noteStat.isSymbolicLink()` or `!noteStat.isFile() ? "invalid" …`.
- Returns `{ combined: shortHash(`${filesStamp}\0${notesStamp}`), filesStamp, notesStamp }`.

*Source: [prototypes.ts:244–256](../../../../packages/studio/src/prototypes.ts#L244-L256)*

### `prototypeStamps(root)`

*Takes `root` (`string`); returns `PrototypeStamps`.*

- Sets the resolved to nothing (`undefined`).
- Tries to updates the resolved to `resolveProtoDir(root)`; if that fails, returns `{ combined: "invalid", filesStamp: "invalid", notesStamp: "invalid" }`.
- Returns `{ combined: "missing", filesStamp: "missing", notesStamp: "missing" }` if the resolved is missing.
- Delegates to `stampsFromScan(resolved.realRoot, walkProtoFiles(resolved.realRoot))`.

*Source: [prototypes.ts:258–269](../../../../packages/studio/src/prototypes.ts#L258-L269)*

### `collectProtoDirs(realRoot)`

*Takes `realRoot` (`string`); returns `string[]`.*

Sets the dirs to `[realRoot]`, sets the walk to `(dir: string) => { let entries: fs.Dirent[]; try { entries = fs.readdirSync(dir, { …`, calls `walk(realRoot)`, and returns the dirs.

*Source: [prototypes.ts:271–297](../../../../packages/studio/src/prototypes.ts#L271-L297)*

### `watchPrototypeTree(root, onChange)`

*Takes `root` (`string`) and `onChange` (`() => void`); returns `{ close(): void; }`.*

- Sets the watchers to whether `new Map<string, fs.FSWatcher>()`.
- Sets the parent watch to nothing (`undefined`).
- Sets the poll timer to nothing (`undefined`).
- Sets the closed to false.
- Sets the last stamp to `prototypeStamps(root).combined`.
- Sets the check changed to `() => { if (closed) return; syncWatchers(); const next = prototypeStamps(root).comb…`.
- Sets the close directory watchers to `() => { for (const w of watchers.values()) { try { w.close(); } catch { continue; }…`.
- Sets the sync watchers to `() => { if (closed) return; let resolved: { protoDir: string; realRoot: string } | …`.
- Tries the following:
  - Updates the parent watch to `fs.watch(root, { recursive: false, persistent: false }, (_e…`.
  - Calls `parentWatch.on("error", () => { parentWatch?.close(); parentWatch = undefined; })`.
  On failure:
    - Updates the parent watch to nothing (`undefined`).
- Calls `syncWatchers()`.
- **`close()`:**
  - Updates the closed to true.
  - When the poll timer exists:
    - Calls `clearInterval(pollTimer)`.
    - Updates the poll timer to nothing (`undefined`).
  - Closes the parent watch.
  - Updates the parent watch to nothing (`undefined`).
  - Calls `closeDirWatchers()`.

*Source: [prototypes.ts:300–395](../../../../packages/studio/src/prototypes.ts#L300-L395)*

### `parsePctPoint(raw, field, status)`

*Takes `raw`, `field` (`string`), and `status` (`number`); returns `PctPoint`.*

- Throws `PrototypeError` if `!Array.isArray(raw)` or the raw's length is not 2.
- Sets `[x, y]` to the raw.
- Throws `PrototypeError` if the x is not a number or the y is not a number or the x is not a valid number or the y is not a valid number.
- Throws `PrototypeError` if the x is below 0 or the x exceeds 100 or the y is below 0 or the y exceeds 100.
- Returns `[round1(x), round1(y)]`.

*Source: [prototypes.ts:397–409](../../../../packages/studio/src/prototypes.ts#L397-L409)*

### `parseNoteText(raw, status)`

*Takes `raw` and `status` (`number`); returns `string`.*

Throws `PrototypeError` (`status, "note must be a string"`) if the raw is not a string, calls `raw.trim()`, throws `PrototypeError` if the trimmed's length is below 1 or the trimmed's length exceeds the maximum note length (`MAX_NOTE_LEN`), and returns the trimmed.

*Source: [prototypes.ts:411–420](../../../../packages/studio/src/prototypes.ts#L411-L420)*

### `parseOptionalBounded(raw, maxLen, field, status)`

*Takes `raw`, `maxLen` (`number`), `field` (`string`), and `status` (`number`); returns `string | undefined`.*

- Returns nothing (`undefined`) if the raw is missing.
- Throws `PrototypeError` (`status, `${field} must be a string``) if the raw is not a string.
- Calls `raw.trim()`.
- Returns nothing (`undefined`) if the trimmed is empty.
- Throws `PrototypeError` if the trimmed's length exceeds the maximum length.
- Returns the trimmed.

*Source: [prototypes.ts:422–433](../../../../packages/studio/src/prototypes.ts#L422-L433)*

### `parseOptionalVp(raw, status)`

*Takes `raw` and `status` (`number`); returns `"m" | undefined`.*

Returns nothing (`undefined`) if the raw is missing, throws `PrototypeError` (`status, "vp must be 'm'"`) if the raw is not "m", and returns "m".

*Source: [prototypes.ts:435–441](../../../../packages/studio/src/prototypes.ts#L435-L441)*

### `canonicalNote(note)`

*Takes `note` (`PrototypeNote`); returns `PrototypeNote`.*

Returns whether `{ id: note.id, file: note.file, ...(note.sel` is not `undefined ? { sel: note.sel } : {}), ...…`.

*Source: [prototypes.ts:443–454](../../../../packages/studio/src/prototypes.ts#L443-L454)*

### `serializeNotes(notes)`

*Takes `notes` (`readonly PrototypeNote[]`); returns `string`.*

Returns '{\n "v": 1,\n "notes": []\n}\n' if the notes is empty, calls `notes.map((entry) => ` ${JSON.stringify(canonicalNote(entry))}`)`, and returns ``{\n "v": 1,\n "notes": [\n${lines.join(",\n")}\n ]\n}\n``.

*Source: [prototypes.ts:456–460](../../../../packages/studio/src/prototypes.ts#L456-L460)*

### `writeAtomic(file, text)`

*Takes `file` (`string`) and `text` (`string`).*

- Sets the temporary to ``${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp``.
- Runs with guaranteed cleanup:
  - Calls `fs.writeFileSync(temporary, text, "utf8")`.
  - Calls `fs.renameSync(temporary, file)`.
  Always afterwards: calls `fs.rmSync(temporary, { force: true })`.

*Source: [prototypes.ts:462–470](../../../../packages/studio/src/prototypes.ts#L462-L470)*

### `parseStoredNote(raw)`

*Takes `raw`; returns `PrototypeNote`.*

- Throws `PrototypeError` if the raw is not set or the raw is not an object or `Array.isArray(raw)`.
- Sets the rec to the raw.
- Throws `PrototypeError` if the rec's ID is not a string or `rec.id.trim().length` is 0.
- Sets the file to nothing (`undefined`).
- Tries to updates the file to `parseProtoFile(rec.file)`; if that fails, throws `PrototypeError`.
- Calls `parsePctPoint(rec.xy, "xy", 409)`.
- Calls `parseOptionalBounded(rec.sel, MAX_SEL_LEN, "sel", 409)`.
- Calls `parseOptionalBounded(rec.txt, MAX_TXT_LEN, "txt", 409)`.
- Sets the at to nothing (`undefined`) when the rec's at is missing, otherwise `parsePctPoint(rec.at, "at", 409)`.
- Calls `parseOptionalVp(rec.vp, 409)`.
- Calls `parseNoteText(rec.note, 409)`.
- Delegates to `canonicalNote({ id: rec.id.trim(), file, xy, sel, txt, at, vp, note })`.

*Source: [prototypes.ts:472–493](../../../../packages/studio/src/prototypes.ts#L472-L493)*

### `readNotesStrict(realRoot)`

*Takes `realRoot` (`string`); returns `PrototypeNote[]`.*

- Calls `path.join(realRoot, NOTES_FILE)`.
- Calls `fs.lstatSync(notesPath, { throwIfNoEntry: false })`.
- Returns an empty list if the stat is missing.
- Throws `PrototypeError` if `stat.isSymbolicLink()` or `!stat.isFile()`.
- Calls `fs.realpathSync(notesPath)`.
- Throws `PrototypeError` if the real notes does not start with realRoot + path.sep.
- Sets the parsed to nothing (`undefined`).
- Tries to updates the parsed to `JSON.parse(fs.readFileSync(realNotes, "utf8"))`; if that fails, throws `PrototypeError`.
- Throws `PrototypeError` if the parsed is not set or the parsed is not an object or `Array.isArray(parsed)`.
- Sets the doc to the parsed.
- Throws `PrototypeError` if the doc's v is not 1 or `!Array.isArray(doc.notes)`.
- Throws `PrototypeError` if the doc's notes length exceeds the maximum notes (`MAX_NOTES`).
- Sets the seen to whether `new Set<string>()`.
- Delegates to `doc.notes.map((entry) => { const parsedNote = parseStoredNote(entry); if (seen.has(pars…`.

*Source: [prototypes.ts:495–531](../../../../packages/studio/src/prototypes.ts#L495-L531)*

### `nextNoteId(notes)`

*Takes `notes` (`readonly PrototypeNote[]`); returns `string`.*

- Sets the used to `new Set(notes.map((n) => n.id))`.
- Sets the maximum to 0.
- Walks through each n in the notes:
  - Calls `/^n(\d+)$/.exec(n.id)`.
  - When the match exists:
    - Calls `Number.parseInt(match[1], 10)`.
    - If the value exceeds the maximum, updates the maximum to the value.
- Sets the candidate to `max + 1`.
- While the used already contains ``n${candidate}``:
  - Increments the candidate.
- Returns ``n${candidate}``.

*Source: [prototypes.ts:533–546](../../../../packages/studio/src/prototypes.ts#L533-L546)*

### `listPrototypes(root, slot, token?)`

*Takes `root` (`string`), `slot` (`number`), and optional `token` (`string`); returns `PrototypesSnapshot`.*

- Sets the resolved to nothing (`undefined`).
- Tries the following:
  - Updates the resolved to `resolveProtoDir(root)`.
  If `error (e)` occurs:
    - Sets the message to the e's message when `e instanceof Error`, otherwise `String(e)`.
    - Returns `{ slot, token, exists: false, filesStamp: "invalid", notesStamp: "invalid", files: [], no…`.
- Returns `{ slot, token, exists: false, filesStamp: "missing", notesStamp: "missing", files: [], no…` if the resolved is missing.
- Calls `walkProtoFiles(resolved.realRoot)`.
- Calls `stampsFromScan(resolved.realRoot, scanned)`.
- Calls `scanned .filter((f) => /\.html?$/i.test(f.rel)) .sort((a, b) => { if (a.rel === "index.…`.
- Sets the notes to an empty list.
- Sets the notes error to nothing (`undefined`).
- Tries to updates the notes to `readNotesStrict(resolved.realRoot)`; if that fails, updates the notes error to `e instanceof Error ? e.message : String(e)`.
- Sets the counts to whether `new Map<string, number>()`.
- Walks through each note in the notes:
  - Saves its file in the counts.
- Calls `htmlFiles.map((f) => ({ file: f.rel, ...prototypeInfo(f.real, f.rel, f.stat), openNotes…`.
- Returns `{ slot, token, exists: true, filesStamp: stamps.filesStamp, notesStamp: stamps.notesStamp…`.

*Source: [prototypes.ts:548–611](../../../../packages/studio/src/prototypes.ts#L548-L611)*

### `mutateProtoNotes(root, rawBody, slot, token?)`

*Takes `root` (`string`), `rawBody`, `slot` (`number`), and optional `token` (`string`); returns `ProtoNoteMutationResult`.*

- Throws `PrototypeError` if the raw body is not set or the raw body is not an object or `Array.isArray(rawBody)`.
- Calls `resolveProtoDir(root)`.
- Throws `PrototypeError` if the resolved is missing.
- Sets `{ realRoot }` to the resolved.
- Calls `path.join(realRoot, NOTES_FILE)`.
- Calls `readNotesStrict(realRoot)`.
- Sets the body to the raw body.
- When the body's op is "add":
  - Throws `PrototypeError` if the existing's length is at least the maximum notes (`MAX_NOTES`).
  - Calls `parseProtoFile(body.file)`.
  - Throws `PrototypeError` if `!/\.html?$/i.test(file)`.
  - Calls `containFile(realRoot, file)`.
  - Calls `parsePctPoint(body.xy, "xy", 400)`.
  - Calls `parseOptionalBounded(body.sel, MAX_SEL_LEN, "sel", 400)`.
  - Calls `parseOptionalBounded(body.txt, MAX_TXT_LEN, "txt", 400)`.
  - Sets the at to nothing (`undefined`) when the body's at is missing, otherwise `parsePctPoint(body.at, "at", 400)`.
  - Calls `parseOptionalVp(body.vp, 400)`.
  - Calls `parseNoteText(body.note, 400)`.
  - Calls `nextNoteId(existing)`.
  - Sets the next notes to `[...existing, canonicalNote({ id, file, xy, sel, txt, at, vp, note })]`.
  - Calls `writeAtomic(notesPath, serializeNotes(nextNotes))`.
  - Returns `{ id, snapshot: listPrototypes(root, slot, token) }`.
- When the body's op is "edit":
  - Throws `PrototypeError` (`400, "note id is required"`) if the body's ID is not a string or `body.id.trim().length` is 0.
  - Calls `body.id.trim()`.
  - Calls `parseNoteText(body.note, 400)`.
  - Finds the position in the existing whose ID matches the ID.
  - Throws `PrototypeError` (`404, "note not found"`) if the index is below 0.
  - Calls `existing.map((entry, idx) => (idx === index ? canonicalNote({ ...entry, note }) : entry…`.
  - Calls `writeAtomic(notesPath, serializeNotes(nextNotes))`.
  - Returns `{ id, snapshot: listPrototypes(root, slot, token) }`.
- When the body's op is "delete":
  - Throws `PrototypeError` (`400, "note id is required"`) if the body's ID is not a string or `body.id.trim().length` is 0.
  - Calls `body.id.trim()`.
  - Finds the position in the existing whose ID matches the ID.
  - Throws `PrototypeError` (`404, "note not found"`) if the index is below 0.
  - Calls `existing.filter((_, idx) => idx !== index)`.
  - When the next notes is empty:
    - Calls `fs.rmSync(notesPath, { force: true })`.
  - Otherwise:
    - Calls `writeAtomic(notesPath, serializeNotes(nextNotes))`.
  - Returns `{ id, snapshot: listPrototypes(root, slot, token) }`.
- Throws `PrototypeError`.

*Source: [prototypes.ts:613–677](../../../../packages/studio/src/prototypes.ts#L613-L677)*

### `findLastClosingTagOutsideRaw(html, tagName)`

*Takes `html` (`string`) and `tagName` (`"body" | "html"`); returns `number`.*

- Sets the token re to whether `/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/styl…`.
- Sets the last to -1.
- Walks through each match in `html.matchAll(tokenRe)`:
  - If `match[1]?.toLowerCase()` is the tag name, updates the last to `match.index!`.
- Returns the last.

*Source: [prototypes.ts:973–980](../../../../packages/studio/src/prototypes.ts#L973-L980)*

### `injectBridge(html, file, studioOrigin)`

*Takes `html` (`string`), `file` (`string`), and `studioOrigin` (`string`); returns `string`.*

- Calls `JSON.stringify({ file, studioOrigin }) .replace(/</g, "\\u003c") .replace(/\u2028/g, "\…`.
- Sets the script to whether ``<script data-vs-proto-bridge>${BRIDGE_SOURCE}(${payload});</script>``.
- Calls `findLastClosingTagOutsideRaw(html, "body")`.
- Returns ``${html.slice(0, bodyIdx)}${script}${html.slice(bodyIdx)}`` if the body index is at least 0.
- Calls `findLastClosingTagOutsideRaw(html, "html")`.
- Returns ``${html.slice(0, htmlIdx)}${script}${html.slice(htmlIdx)}`` when the html index is at least 0, otherwise returns ``${html}${script}``.

*Source: [prototypes.ts:982–997](../../../../packages/studio/src/prototypes.ts#L982-L997)*

### `resolvePrototypeAsset(root, rawRelPath, studioOrigin)`

*Takes `root` (`string`), `rawRelPath` (`string`), and `studioOrigin` (`string`); returns `PrototypeAsset`.*

- Calls `parseProtoFile(rawRelPath)`.
- Calls `resolveProtoDir(root)`.
- Throws `PrototypeError` if the resolved is missing.
- Calls `containFile(resolved.realRoot, relPath)`.
- Calls `path.posix.extname(relPath).toLowerCase()`.
- Sets the content type to MIME_TYPES[ext] ?? "application/octet-stream.
- Sets the is html to ext === ".html" || ext === ".htm.
- Returns `{ body: fs.readFileSync(realFile), contentType, isHtml: false }` if the is html is missing.
- Calls `fs.readFileSync(realFile, "utf8")`.
- Returns `{ body: Buffer.from(injectBridge(html, relPath, studioOrigin), "utf8"), contentType, isHt…`.

*Source: [prototypes.ts:999–1014](../../../../packages/studio/src/prototypes.ts#L999-L1014)*
