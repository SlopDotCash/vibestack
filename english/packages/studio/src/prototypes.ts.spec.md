# prototypes.ts

*Source: [packages/studio/src/prototypes.ts](../../../../packages/studio/src/prototypes.ts) · TypeScript · rev `5b6e13d0eab8`*

## Data Shapes & Contracts

### `PrototypeStamps` *(Data Shape)* · [prototypes.ts:54–58](../../../../packages/studio/src/prototypes.ts#L54-L58)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **combined** | text | required, read-only |
| **filesStamp** | text | required, read-only |
| **notesStamp** | text | required, read-only |

### `PrototypeAsset` *(Data Shape)* · [prototypes.ts:60–64](../../../../packages/studio/src/prototypes.ts#L60-L64)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **body** | `Uint8Array` | required, read-only |
| **contentType** | text | required, read-only |
| **isHtml** | yes/no flag | required, read-only |

### `PrototypeError` *(Class)* · [prototypes.ts:66–74](../../../../packages/studio/src/prototypes.ts#L66-L74)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **status** | number | required, read-only |

### `ScannedFile` *(Data Shape)* · [prototypes.ts:179–183](../../../../packages/studio/src/prototypes.ts#L179-L183)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **rel** | text | required, read-only |
| **real** | text | required, read-only |
| **stat** | `fs.BigIntStats` | required, read-only |

## Behavior

### `PROTO_NOTES_MAX_BYTES`

*Returns number.*

Sets the prototype notes maximum bytes (`PROTO_NOTES_MAX_BYTES`) to 32 KB.

*Source: [prototypes.ts:22](../../../../packages/studio/src/prototypes.ts#L22)*

### `MIME_TYPES`

| Key | Value |
| :--- | :--- |
| `.html` | "text/html; charset=utf-8" |
| `.htm` | "text/html; charset=utf-8" |
| `.css` | "text/css; charset=utf-8" |
| `.js` | "text/javascript; charset=utf-8" |
| `.mjs` | "text/javascript; charset=utf-8" |
| `.json` | "application/json; charset=utf-8" |
| `.svg` | "image/svg+xml" |
| `.png` | "image/png" |
| `.jpg` | "image/jpeg" |
| `.jpeg` | "image/jpeg" |
| `.gif` | "image/gif" |
| `.webp` | "image/webp" |
| `.ico` | "image/x-icon" |
| `.woff` | "font/woff" |
| `.woff2` | "font/woff2" |
| `.ttf` | "font/ttf" |
| `.txt` | "text/plain; charset=utf-8" |
| `.map` | "application/json; charset=utf-8" |

*Source: [prototypes.ts:24–43](../../../../packages/studio/src/prototypes.ts#L24-L43)*

### `HTML_ENTITIES`

| Key | Value |
| :--- | :--- |
| `amp` | "&" |
| `lt` | "<" |
| `gt` | ">" |
| `quot` | '"' |
| `apos` | "'" |
| `nbsp` | " " |

*Source: [prototypes.ts:45–52](../../../../packages/studio/src/prototypes.ts#L45-L52)*

### `shortHash(text)`

*Takes `text` (text); returns text.*

Delegates to `createHash("sha256").update(text).digest("hex").slice(0, 12)`.

*Source: [prototypes.ts:76–78](../../../../packages/studio/src/prototypes.ts#L76-L78)*

### `round1(value)`

*Takes `value` (number); returns number.*

Returns `Math.round(value * 10) / 10`.

*Source: [prototypes.ts:80–82](../../../../packages/studio/src/prototypes.ts#L80-L82)*

### `parseProtoFile(raw)`

*Takes `raw`; returns text.*

```mermaid
flowchart TD
    s1(["parseProtoFile"])
    s2{"the raw is not a string or the raw is empty?"}
    s1 --> s2
    s3["Fail: PrototypeError (400, invalid prototyp…"]
    s2 -- "Yes" --> s3
    s4{"raw.includes(\0) or raw.includes(\\) or the…?"}
    s2 --> s4
    s5["Fail: PrototypeError (400, invalid prototyp…"]
    s4 -- "Yes" --> s5
    s6["Splits raw on /"]
    s4 --> s6
    s7["For each segment in segments"]
    s6 --> s7
    s8["Joins segments with /"]
    s7 --> s8
```

- Throws `PrototypeError` (`400, "invalid prototype file path"`) if the raw is not a string or the raw is empty.
- Throws `PrototypeError` (`400, "invalid prototype file path"`) if `raw.includes("\0")` or `raw.includes("\\")` or the raw starts with "/" or the raw ends with "/".
- Splits `raw` on "/".
- Walks through each segment in the segments:
  - Throws `PrototypeError` (`400, "invalid prototype file path"`) if the segment is empty or the segment is "." or the segment is ".." or the segment starts with ".".
- Joins `segments` with "/".

*Source: [prototypes.ts:84–98](../../../../packages/studio/src/prototypes.ts#L84-L98)*

### `resolveProtoDir(root)`

*Takes `root` (text); returns optional `{ protoDir: string; realRoot: string; }`.*

```mermaid
flowchart TD
    s1(["resolveProtoDir"])
    s2["Builds path from root / PROTO_DIR"]
    s1 --> s2
    s3["fs.lstatSync(protoDir, { throwIfNoEntry: fals…"]
    s2 --> s3
    s4{"the stat is missing?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6{"stat.isSymbolicLink()?"}
    s4 --> s6
    s7["Fail: PrototypeError"]
    s6 -- "Yes" --> s7
    s8{"!stat.isDirectory()?"}
    s6 --> s8
    s9["Fail: PrototypeError"]
    s8 -- "Yes" --> s9
    s10(["Return { protoDir, realRoot: fs.realpathSy…"])
    s8 --> s10
```

- Builds a temporary path alongside the destination.
- Calls `fs.lstatSync(protoDir, { throwIfNoEntry: false })`.
- Returns nothing (`undefined`) if the stat is missing.
- Throws `PrototypeError` if `stat.isSymbolicLink()`.
- Throws `PrototypeError` if `!stat.isDirectory()`.
- Returns `{ protoDir, realRoot: fs.realpathSync(protoDir) }`.

*Source: [prototypes.ts:100–111](../../../../packages/studio/src/prototypes.ts#L100-L111)*

### `containFile(realRoot, relPosix)`

*Takes `realRoot` (text) and `relPosix` (text); returns text.*

```mermaid
flowchart TD
    s1(["containFile"])
    s2["Splits relPosix on /"]
    s1 --> s2
    s3["Set current"]
    s2 --> s3
    s4["For let i = 0; i segments.length - 1; i++"]
    s3 --> s4
    s5["Builds path from current / segments[segments.…"]
    s4 --> s5
    s6["fs.lstatSync(candidate, { throwIfNoEntry: fal…"]
    s5 --> s6
    s7{"the stat is missing?"}
    s6 --> s7
    s8["Fail: PrototypeError (404, prototype file n…"]
    s7 -- "Yes" --> s8
    s9{"stat.isSymbolicLink() or !stat.isFile()?"}
    s7 --> s9
    s10["Fail: PrototypeError"]
    s9 -- "Yes" --> s10
    s11["fs.realpathSync(candidate)"]
    s9 --> s11
    s12{"the real file does not start with realRoot …?"}
    s11 --> s12
    s13["Fail: PrototypeError"]
    s12 -- "Yes" --> s13
    s14(["Return realFile"])
    s12 --> s14
```

- Splits `relPosix` on "/".
- Sets the current to the real root.
- For let i = 0; i < segments.length - 1; i++:
  - Updates the current to `path.join(current, segments[i])`.
  - Calls `fs.lstatSync(current, { throwIfNoEntry: false })`.
  - Throws `PrototypeError` (`404, "prototype file not found"`) if the directory stat is missing.
  - Throws `PrototypeError` if `dirStat.isSymbolicLink()` or `!dirStat.isDirectory()`.
- Builds a temporary path alongside the destination.
- Calls `fs.lstatSync(candidate, { throwIfNoEntry: false })`.
- Throws `PrototypeError` (`404, "prototype file not found"`) if the stat is missing.
- Throws `PrototypeError` if `stat.isSymbolicLink()` or `!stat.isFile()`.
- Calls `fs.realpathSync(candidate)`.
- Throws `PrototypeError` if the real file does not start with realRoot + path.sep.
- Returns the real file.

*Source: [prototypes.ts:113–135](../../../../packages/studio/src/prototypes.ts#L113-L135)*

### `decodeHtmlEntities(text)`

*Takes `text` (text); returns text.*

Delegates to `text.replace(/&(?:#(\d+)|#x([0-9a-fA-F]+)|([a-zA-Z]+));/g, (full, dec, hex, named) => {…`.

*Source: [prototypes.ts:137–150](../../../../packages/studio/src/prototypes.ts#L137-L150)*

### `readPrefixUtf8(realFile, maxBytes)`

*Takes `realFile` (text) and `maxBytes` (number); returns text.*

- Calls `fs.openSync(realFile, "r")`.
- Runs with guaranteed cleanup:
  - Calls `Buffer.allocUnsafe(maxBytes)`.
  - Calls `fs.readSync(fd, buffer, 0, maxBytes, 0)`.
  - Delegates to `buffer.subarray(0, bytesRead).toString("utf8")`.
  Always afterwards: calls `fs.closeSync(fd)`.

*Source: [prototypes.ts:152–161](../../../../packages/studio/src/prototypes.ts#L152-L161)*

### `extractTitle(realFile, relPosix)`

*Takes `realFile` (text) and `relPosix` (text); returns text.*

- Calls `path.posix.basename(relPosix, path.posix.extname(relPosix))`.
- Tries the following:
  - Calls `readPrefixUtf8(realFile, TITLE_SCAN_BYTES)`.
  - Calls `/<title\b[^>]*>/i.exec(chunk)`.
  - Returns the fallback if the open match is missing.
  - Sets the start to `openMatch.index + openMatch[0].length`.
  - Calls `chunk.slice(start).search(/<\/title\s*>/i)`.
  - Returns the fallback if the close direction is below 0.
  - Joins `Array.from(decodeHtmlEntities(chunk.slice(start, start + closeRel)).replace(/\s+/g, " ").trim()).slice(0, MAX_TITLE_LEN)` with "".
  - Returns whether the cleaned exists or the fallback exists.
  On failure:
    - Returns the fallback.

*Source: [prototypes.ts:163–177](../../../../packages/studio/src/prototypes.ts#L163-L177)*

### `walkProtoFiles(realRoot)`

*Takes `realRoot` (text); returns list of `ScannedFile`.*

```mermaid
flowchart TD
    s1(["walkProtoFiles"])
    s2["Set found"]
    s1 --> s2
    s3["Set visit(dir, prefix)"]
    s2 --> s3
    s4["visit(realRoot, )"]
    s3 --> s4
    s5["Sorts found"]
    s4 --> s5
    s6(["Return found"])
    s5 --> s6
```

- Sets the found to an empty list.
- Helper **`visit(dir, prefix)`:**
  - Lists entries in directory `dir`.
  - Walks through each entry in the entries:
    - When `!(entry.name.startsWith(".") || entry.isSymbolicLink())`:
      - Builds a temporary path alongside the destination.
      - Sets the direction to ``${prefix}/${entry.name}`` when the prefix exists, otherwise its name.
      - Calls `fs.lstatSync(full, { bigint: true, throwIfNoEntry: false })`.
      - When the stat exists or `stat.isSymbolicLink()`:
        - When `stat.isDirectory()`:
          - Calls `fs.realpathSync(full)`.
          - If the real directory starts with realRoot + path.sep, calls `visit(realDir, rel)`.
        - Otherwise:
          - When `stat.isFile()`:
            - Calls `fs.realpathSync(full)`.
            - If the real file starts with realRoot + path.sep, appends `{ rel, real: realFile, stat }` to the found.
- Calls `visit(realRoot, "")`.
- Sorts `found`.
- Returns the found.

*Source: [prototypes.ts:185–209](../../../../packages/studio/src/prototypes.ts#L185-L209)*

### `makeProtoToken()`

*Returns text.*

Delegates to `randomBytes(16).toString("hex")`.

*Source: [prototypes.ts:212–214](../../../../packages/studio/src/prototypes.ts#L212-L214)*

### `matchesProtoToken(candidate, expected)`

*Takes `candidate` (text) and `expected` (text); returns yes/no flag.*

Calls `Buffer.from(candidate, "utf8")`, calls `Buffer.from(expected, "utf8")`, and returns whether the a's byte length is the b's byte length and `timingSafeEqual(a, b)`.

*Source: [prototypes.ts:217–221](../../../../packages/studio/src/prototypes.ts#L217-L221)*

### `prototypeInfo(realFile, relPosix, stat)`

*Takes `realFile` (text), `relPosix` (text), and `stat` (`fs.BigIntStats`); returns `Pick<PrototypeFile, "stories"` or `"title">`.*

```mermaid
flowchart TD
    s1(["prototypeInfo"])
    s2["Set stamp"]
    s1 --> s2
    s3["titleCache.get(realFile)"]
    s2 --> s3
    s4{"the hit exists and the hit's stamp is the s…?"}
    s3 --> s4
    s5["Return hit.info"]
    s4 -- "Yes" --> s5
    s6["extractTitle(realFile, relPosix)"]
    s4 --> s6
    s7["Set markup"]
    s6 --> s7
    s8["Reads file realFile"]
    s7 --> s8
    s9{"/data-story/i.test(html)?"}
    s8 --> s9
    s10["htmlBindings(relPosix, html, markup)"]
    s9 -- "Yes" --> s10
    s11["Set stories"]
    s9 --> s11
    s12["Set info"]
    s11 --> s12
    s13{"the title cache's size is at least the titl…?"}
    s12 --> s13
    s14["Handle branch"]
    s13 -- "Yes" --> s14
    s15["Stores realFile → { stamp, info } in titleCac…"]
    s13 --> s15
    s16(["Return info"])
    s15 --> s16
```

- Sets the stamp to ``${stat.ino}\0${stat.mtimeNs}\0${stat.ctimeNs}\0${stat.size}``.
- Looks up the real file in the title cache.
- Returns the hit's info if the hit exists and the hit's stamp is the stamp.
- Calls `extractTitle(realFile, relPosix)`.
- Sets the markup to `{ bindings: [], errors: [] }`.
- Reads file `realFile`.
- If `/data-story/i.test(html)`, calls `htmlBindings(relPosix, html, markup)`.
- Sets the stories to `[...new Set(markup.bindings.map((link) => link.id).filter(Boolean))]`.
- Sets the info to an object containing `title` and `stories`.
- When the title cache's size is at least the title cache limit (`TITLE_CACHE_LIMIT`):
  - Sets the oldest to `titleCache.keys().next().value`.
  - If the oldest is present, removes the oldest from the title cache.
- Saves the real file in the title cache.
- Returns the info.

*Source: [prototypes.ts:226–242](../../../../packages/studio/src/prototypes.ts#L226-L242)*

### `stampsFromScan(realRoot, files)`

*Takes `realRoot` (text) and `files` (list of `ScannedFile`); returns `PrototypeStamps`.*

- Calls `shortHash( files.map((f) => `${f.rel}\0${f.stat.ino}\0${f.stat.mtimeNs}\0${f.stat.ctime…`.
- Builds a temporary path alongside the destination.
- Calls `fs.lstatSync(notesPath, { bigint: true, throwIfNoEntry: false })`.
- Sets the notes stamp to "absent" when the note stat is missing, otherwise whether `noteStat.isSymbolicLink()` or `!noteStat.isFile() ? "invalid" …`.
- Returns an object containing `combined`, `filesStamp`, `notesStamp`, and `filesStamp`.

*Source: [prototypes.ts:244–256](../../../../packages/studio/src/prototypes.ts#L244-L256)*

### `prototypeStamps(root)`

*Takes `root` (text); returns `PrototypeStamps`.*

- Sets the resolved to nothing (`undefined`).
- Tries to updates the resolved to `resolveProtoDir(root)`; if that fails, returns an object containing `combined`, `filesStamp`, and `notesStamp`.
- Returns an object containing `combined`, `filesStamp`, and `notesStamp` if the resolved is missing.
- Delegates to `stampsFromScan(resolved.realRoot, walkProtoFiles(resolved.realRoot))`.

*Source: [prototypes.ts:258–269](../../../../packages/studio/src/prototypes.ts#L258-L269)*

### `collectProtoDirs(realRoot)`

*Takes `realRoot` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["collectProtoDirs"])
    s2["Set dirs"]
    s1 --> s2
    s3["Set walk(dir)"]
    s2 --> s3
    s4["walk(realRoot)"]
    s3 --> s4
    s5(["Return dirs"])
    s4 --> s5
```

- Sets the dirs to `[realRoot]`.
- Helper **`walk(dir)`:**
  - Sets the entries to nothing (`undefined`).
  - Tries to updates the entries to `fs.readdirSync(dir, { withFileTypes: true })`; if that fails, returns.
  - Walks through each entry in the entries:
    - When `!(entry.name.startsWith(".") || entry.isSymbolicLink())`:
      - When `entry.isDirectory()`:
        - Builds a temporary path alongside the destination.
        - Tries the following:
          - Calls `fs.realpathSync(full)`.
          - When the real directory starts with realRoot + path.sep:
            - Appends the real directory to the dirs.
            - Calls `walk(realDir)`.
          On failure:
            - Skips to the next iteration.
- Calls `walk(realRoot)`.
- Returns the dirs.

*Source: [prototypes.ts:271–297](../../../../packages/studio/src/prototypes.ts#L271-L297)*

### `watchPrototypeTree(root, onChange)`

*Takes `root` (text) and `onChange` (function returning nothing); returns `{ close(): void; }`.*

- Sets the watchers to `new Map<string, fs.FSWatcher>()`.
- Sets the parent watch to nothing (`undefined`).
- Sets the poll timer to nothing (`undefined`).
- Sets the closed to false.
- Sets the last stamp to `prototypeStamps(root).combined`.
- Helper **`checkChanged()`:**
  - Returns if the closed exists.
  - Calls `syncWatchers()`.
  - Sets the next to `prototypeStamps(root).combined`.
  - When the next is not the last stamp:
    - Updates the last stamp to the next.
    - Calls `onChange()`.
- Helper **`closeDirWatchers()`:**
  - Walks through each `w` in `watchers.values()`:
    - Tries to closes `w`; if that fails, skips to the next iteration.
  - Calls `watchers.clear()`.
- Helper **`syncWatchers()`:**
  - Returns if the closed exists.
  - Sets the resolved to nothing (`undefined`).
  - Tries to updates the resolved to `resolveProtoDir(root)`; if that fails, updates the resolved to nothing (`undefined`).
  - When the resolved is missing:
    - Calls `closeDirWatchers()`.
    - When the poll timer is missing:
      - Updates the poll timer to `setInterval(() => { if (closed) return; if (fs.existsSync(p…`.
      - Calls `pollTimer.unref?.()`.
    - Returns.
  - When the poll timer exists:
    - Calls `clearInterval(pollTimer)`.
    - Updates the poll timer to nothing (`undefined`).
  - Sets the present to `new Set(collectProtoDirs(resolved.realRoot))`.
  - Walks through each directory in the present:
    - When `!(watchers.has(dir))`:
      - Tries the following:
        - Calls `fs.watch(dir, { recursive: false, persistent: false }, () => checkChanged())`.
        - Helper **`w.on("error")`:**
          - If `watchers.get(dir)` is `w`, removes the directory from the watchers.
          - Closes `w`.
          - Calls `checkChanged()`.
        - Saves the directory in the watchers.
        On failure:
          - Skips to the next iteration.
  - Walks through each entry (`dir` and `w`) in the watchers:
    - When the present does not contain the directory:
      - Removes the directory from the watchers.
      - Closes `w`.
- Tries the following:
  - Updates the parent watch to `fs.watch(root, { recursive: false, persistent: false }, (_e…`.
  - Helper **`parentWatch.on("error")`** — Closes the parent watch, then updates the parent watch to nothing (`undefined`).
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

*Takes `raw`, `field` (text), and `status` (number); returns `PctPoint`.*

```mermaid
flowchart TD
    s1(["parsePctPoint"])
    s2{"the raw is not an array or the raw's length…?"}
    s1 --> s2
    s3["Fail: PrototypeError"]
    s2 -- "Yes" --> s3
    s4["Set [x, y]"]
    s2 --> s4
    s5{"x is not a number or y is not a number or x…?"}
    s4 --> s5
    s6["Fail: PrototypeError"]
    s5 -- "Yes" --> s6
    s7{"x is below 0 or x exceeds 100 or y is below…?"}
    s5 --> s7
    s8["Fail: PrototypeError"]
    s7 -- "Yes" --> s8
    s9(["Return [round1(x), round1(y)]"])
    s7 --> s9
```

- Throws `PrototypeError` if the raw is not an array or the raw's length is not 2.
- Sets `[x, y]` to the raw.
- Throws `PrototypeError` if `x` is not a number or `y` is not a number or `x` is not finite or `y` is not finite.
- Throws `PrototypeError` if `x` is below 0 or `x` exceeds 100 or `y` is below 0 or `y` exceeds 100.
- Returns `[round1(x), round1(y)]`.

*Source: [prototypes.ts:397–409](../../../../packages/studio/src/prototypes.ts#L397-L409)*

### `parseNoteText(raw, status)`

*Takes `raw` and `status` (number); returns text.*

Throws `PrototypeError` (`status, "note must be a string"`) if the raw is not a string, trims whitespace from `raw`, throws `PrototypeError` if the trimmed's length is below 1 or the trimmed's length exceeds the maximum note length (`MAX_NOTE_LEN`), and returns the trimmed.

*Source: [prototypes.ts:411–420](../../../../packages/studio/src/prototypes.ts#L411-L420)*

### `parseOptionalBounded(raw, maxLen, field, status)`

*Takes `raw`, `maxLen` (number), `field` (text), and `status` (number); returns optional text.*

```mermaid
flowchart TD
    s1(["parseOptionalBounded"])
    s2{"the raw is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4{"the raw is not a string?"}
    s2 --> s4
    s5["Fail: PrototypeError (status, ${field} must…"]
    s4 -- "Yes" --> s5
    s6["Trims whitespace from raw"]
    s4 --> s6
    s7{"the trimmed is empty?"}
    s6 --> s7
    s8["Return undefined"]
    s7 -- "Yes" --> s8
    s9{"the trimmed's length exceeds the maximum le…?"}
    s7 --> s9
    s10["Fail: PrototypeError"]
    s9 -- "Yes" --> s10
    s11(["Return trimmed"])
    s9 --> s11
```

- Returns nothing (`undefined`) if the raw is missing.
- Throws `PrototypeError` (`status, `${field} must be a string``) if the raw is not a string.
- Trims whitespace from `raw`.
- Returns nothing (`undefined`) if the trimmed is empty.
- Throws `PrototypeError` if the trimmed's length exceeds the maximum length.
- Returns the trimmed.

*Source: [prototypes.ts:422–433](../../../../packages/studio/src/prototypes.ts#L422-L433)*

### `parseOptionalVp(raw, status)`

*Takes `raw` and `status` (number); returns optional `"m"`.*

Returns nothing (`undefined`) if the raw is missing, throws `PrototypeError` (`status, "vp must be 'm'"`) if the raw is not "m", and returns "m".

*Source: [prototypes.ts:435–441](../../../../packages/studio/src/prototypes.ts#L435-L441)*

### `canonicalNote(note)`

*Takes `note` (`PrototypeNote`); returns `PrototypeNote`.*

Returns an object containing `id`, `file`, and `sel`.

*Source: [prototypes.ts:443–454](../../../../packages/studio/src/prototypes.ts#L443-L454)*

### `serializeNotes(notes)`

*Takes `notes` (list of `PrototypeNote`); returns text.*

Returns '{\n "v": 1,\n "notes": []\n}\n' if the notes is empty, transforms each item of the notes, and returns ``{\n "v": 1,\n "notes": [\n${lines.join(",\n")}\n ]\n}\n``.

*Source: [prototypes.ts:456–460](../../../../packages/studio/src/prototypes.ts#L456-L460)*

### `writeAtomic(file, text)`

*Takes `file` (text) and `text` (text).*

- Sets the temporary to ``${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp``.
- Runs with guaranteed cleanup:
  - Writes file `temporary`.
  - Calls `fs.renameSync(temporary, file)`.
  Always afterwards: calls `fs.rmSync(temporary, { force: true })`.

*Source: [prototypes.ts:462–470](../../../../packages/studio/src/prototypes.ts#L462-L470)*

### `parseStoredNote(raw)`

*Takes `raw`; returns `PrototypeNote`.*

```mermaid
flowchart TD
    s1(["parseStoredNote"])
    s2{"the raw is not set or the raw is not an obj…?"}
    s1 --> s2
    s3["Fail: PrototypeError"]
    s2 -- "Yes" --> s3
    s4["Set rec"]
    s2 --> s4
    s5{"the rec's ID is not a string or rec.id.trim…?"}
    s4 --> s5
    s6["Fail: PrototypeError"]
    s5 -- "Yes" --> s6
    s7["Set file"]
    s5 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
    s9["parsePctPoint(rec.xy, xy, 409)"]
    s8 --> s9
    s10["parseOptionalBounded(rec.sel, MAX_SEL_LEN, se…"]
    s9 --> s10
    s11["parseOptionalBounded(rec.txt, MAX_TXT_LEN, tx…"]
    s10 --> s11
    s12["Set at"]
    s11 --> s12
    s13["parseOptionalVp(rec.vp, 409)"]
    s12 --> s13
    s14["parseNoteText(rec.note, 409)"]
    s13 --> s14
    s15["canonicalNote({ id: rec.id.trim(), file, xy, …"]
    s14 --> s15
```

- Throws `PrototypeError` if the raw is not set or the raw is not an object or the raw is an array.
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

*Takes `realRoot` (text); returns list of `PrototypeNote`.*

```mermaid
flowchart TD
    s1(["readNotesStrict"])
    s2["Builds path from realRoot / NOTES_FILE"]
    s1 --> s2
    s3["fs.lstatSync(notesPath, { throwIfNoEntry: fal…"]
    s2 --> s3
    s4{"the stat is missing?"}
    s3 --> s4
    s5["Return []"]
    s4 -- "Yes" --> s5
    s6{"stat.isSymbolicLink() or !stat.isFile()?"}
    s4 --> s6
    s7["Fail: PrototypeError"]
    s6 -- "Yes" --> s7
    s8["fs.realpathSync(notesPath)"]
    s6 --> s8
    s9{"the real notes does not start with realRoot…?"}
    s8 --> s9
    s10["Fail: PrototypeError"]
    s9 -- "Yes" --> s10
    s11["Set parsed"]
    s9 --> s11
    s12["Protected scope + error handlers"]
    s11 --> s12
    s13{"the parsed is not set or the parsed is not …?"}
    s12 --> s13
    s14["Fail: PrototypeError"]
    s13 -- "Yes" --> s14
    s15["Set doc"]
    s13 --> s15
    s16{"the doc's v is not 1 or the doc's notes is …?"}
    s15 --> s16
    s17["Fail: PrototypeError"]
    s16 -- "Yes" --> s17
    s18{"the doc's notes length exceeds the maximum …?"}
    s16 --> s18
    s19["Fail: PrototypeError"]
    s18 -- "Yes" --> s19
    s20["Set seen"]
    s18 --> s20
    s21["Maps each item of doc.notes ((entry) = { cons…"]
    s20 --> s21
```

- Builds a temporary path alongside the destination.
- Calls `fs.lstatSync(notesPath, { throwIfNoEntry: false })`.
- Returns an empty list if the stat is missing.
- Throws `PrototypeError` if `stat.isSymbolicLink()` or `!stat.isFile()`.
- Calls `fs.realpathSync(notesPath)`.
- Throws `PrototypeError` if the real notes does not start with realRoot + path.sep.
- Sets the parsed to nothing (`undefined`).
- Tries to updates the parsed to `JSON.parse(fs.readFileSync(realNotes, "utf8"))`; if that fails, throws `PrototypeError`.
- Throws `PrototypeError` if the parsed is not set or the parsed is not an object or the parsed is an array.
- Sets the doc to the parsed.
- Throws `PrototypeError` if the doc's v is not 1 or the doc's notes is not an array.
- Throws `PrototypeError` if the doc's notes length exceeds the maximum notes (`MAX_NOTES`).
- Sets the seen to `new Set<string>()`.
- Transforms each item of the doc's notes.

*Source: [prototypes.ts:495–531](../../../../packages/studio/src/prototypes.ts#L495-L531)*

### `nextNoteId(notes)`

*Takes `notes` (list of `PrototypeNote`); returns text.*

```mermaid
flowchart TD
    s1(["nextNoteId"])
    s2["Set used"]
    s1 --> s2
    s3["Set maximum"]
    s2 --> s3
    s4["For each n in notes"]
    s3 --> s4
    s5["Set candidate"]
    s4 --> s5
    s6["For used.has(n${candidate})"]
    s5 --> s6
    s7(["Return n${candidate}"])
    s6 --> s7
```

- Sets the used to `new Set(notes.map((n) => n.id))`.
- Sets the maximum to 0.
- Walks through each `n` in the notes:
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

*Takes `root` (text), `slot` (number), and optional `token` (text); returns `PrototypesSnapshot`.*

```mermaid
flowchart TD
    s1(["listPrototypes"])
    s2["Set resolved"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4{"the resolved is missing?"}
    s3 --> s4
    s5["Return { slot, token, exists: false, filesS…"]
    s4 -- "Yes" --> s5
    s6["walkProtoFiles(resolved.realRoot)"]
    s4 --> s6
    s7["stampsFromScan(resolved.realRoot, scanned)"]
    s6 --> s7
    s8["Sorts scanned .filter((f) = /\.html?$/i.test(…"]
    s7 --> s8
    s9["Set notes"]
    s8 --> s9
    s10["Set notes error"]
    s9 --> s10
    s11["Protected scope + error handlers"]
    s10 --> s11
    s12["Set counts"]
    s11 --> s12
    s13["For each note in notes"]
    s12 --> s13
    s14["Maps each item of htmlFiles ((f) = ({ file: f…"]
    s13 --> s14
    s15(["Return { slot, token, exists: true, filesS…"])
    s14 --> s15
```

- Sets the resolved to nothing (`undefined`).
- Tries the following:
  - Updates the resolved to `resolveProtoDir(root)`.
  If `error (e)` occurs:
    - Sets the message to the e's message when `e instanceof Error`, otherwise `String(e)`.
    - Returns an object containing `slot`, `exists`, `filesStamp`, `notesStamp`, and `files`.
- Returns an object containing `slot`, `exists`, `filesStamp`, `notesStamp`, and `files` if the resolved is missing.
- Calls `walkProtoFiles(resolved.realRoot)`.
- Calls `stampsFromScan(resolved.realRoot, scanned)`.
- Sorts `scanned
    .filter((f) => /\.html?$/i.test(f.rel))`.
- Sets the notes to an empty list.
- Sets the notes error to nothing (`undefined`).
- Tries to updates the notes to `readNotesStrict(resolved.realRoot)`; if that fails, updates the notes error to `e instanceof Error ? e.message : String(e)`.
- Sets the counts to `new Map<string, number>()`.
- Walks through each note in the notes:
  - Saves its file in the counts.
- Transforms each item of the html files.
- Returns an object containing `slot`, `exists`, `filesStamp`, and `notesStamp`.

*Source: [prototypes.ts:548–611](../../../../packages/studio/src/prototypes.ts#L548-L611)*

### `mutateProtoNotes(root, rawBody, slot, token?)`

*Takes `root` (text), `rawBody`, `slot` (number), and optional `token` (text); returns `ProtoNoteMutationResult`.*

```mermaid
flowchart TD
    s1(["mutateProtoNotes"])
    s2{"the raw body is not set or the raw body is …?"}
    s1 --> s2
    s3["Fail: PrototypeError"]
    s2 -- "Yes" --> s3
    s4["resolveProtoDir(root)"]
    s2 --> s4
    s5{"the resolved is missing?"}
    s4 --> s5
    s6["Fail: PrototypeError"]
    s5 -- "Yes" --> s6
    s7["Set { realRoot }"]
    s5 --> s7
    s8["Builds path from realRoot / NOTES_FILE"]
    s7 --> s8
    s9["readNotesStrict(realRoot)"]
    s8 --> s9
    s10["Set body"]
    s9 --> s10
    s11{"the body's op is add?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13{"the body's op is edit?"}
    s11 --> s13
    s14["Handle branch"]
    s13 -- "Yes" --> s14
    s15{"the body's op is delete?"}
    s13 --> s15
    s16["Handle branch"]
    s15 -- "Yes" --> s16
    s17["Fail: PrototypeError"]
    s15 --> s17
```

- Throws `PrototypeError` if the raw body is not set or the raw body is not an object or the raw body is an array.
- Calls `resolveProtoDir(root)`.
- Throws `PrototypeError` if the resolved is missing.
- Sets `{ realRoot }` to the resolved.
- Builds a temporary path alongside the destination.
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
  - Returns an object containing `id` and `slot`.
- When the body's op is "edit":
  - Throws `PrototypeError` (`400, "note id is required"`) if the body's ID is not a string or `body.id.trim().length` is 0.
  - Trims whitespace from `body.id`.
  - Calls `parseNoteText(body.note, 400)`.
  - Finds the position in the existing whose ID matches the ID.
  - Throws `PrototypeError` (`404, "note not found"`) if the index is below 0.
  - Transforms each item of the existing.
  - Calls `writeAtomic(notesPath, serializeNotes(nextNotes))`.
  - Returns an object containing `id` and `slot`.
- When the body's op is "delete":
  - Throws `PrototypeError` (`400, "note id is required"`) if the body's ID is not a string or `body.id.trim().length` is 0.
  - Trims whitespace from `body.id`.
  - Finds the position in the existing whose ID matches the ID.
  - Throws `PrototypeError` (`404, "note not found"`) if the index is below 0.
  - Filters the existing to items `(_, idx) => idx !== index`.
  - When the next notes is empty:
    - Calls `fs.rmSync(notesPath, { force: true })`.
  - Otherwise:
    - Calls `writeAtomic(notesPath, serializeNotes(nextNotes))`.
  - Returns an object containing `id` and `slot`.
- Throws `PrototypeError`.

*Source: [prototypes.ts:613–677](../../../../packages/studio/src/prototypes.ts#L613-L677)*

### `findLastClosingTagOutsideRaw(html, tagName)`

*Takes `html` (text) and `tagName` ("body" or "html"); returns number.*

- Sets the token re to `/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/styl…`.
- Sets the last to -1.
- Walks through each match in `html.matchAll(tokenRe)`:
  - If `match[1]?.toLowerCase()` is the tag name, updates the last to `match.index!`.
- Returns the last.

*Source: [prototypes.ts:973–980](../../../../packages/studio/src/prototypes.ts#L973-L980)*

### `injectBridge(html, file, studioOrigin)`

*Takes `html` (text), `file` (text), and `studioOrigin` (text); returns text.*

- Calls `JSON.stringify({ file, studioOrigin }) .replace(/</g, "\\u003c") .replace(/\u2028/g, "\…`.
- Sets the script to ``<script data-vs-proto-bridge>${BRIDGE_SOURCE}(${payload});</script>``.
- Calls `findLastClosingTagOutsideRaw(html, "body")`.
- Returns ``${html.slice(0, bodyIdx)}${script}${html.slice(bodyIdx)}`` if the body index is at least 0.
- Calls `findLastClosingTagOutsideRaw(html, "html")`.
- Returns ``${html.slice(0, htmlIdx)}${script}${html.slice(htmlIdx)}`` when the html index is at least 0, otherwise returns ``${html}${script}``.

*Source: [prototypes.ts:982–997](../../../../packages/studio/src/prototypes.ts#L982-L997)*

### `resolvePrototypeAsset(root, rawRelPath, studioOrigin)`

*Takes `root` (text), `rawRelPath` (text), and `studioOrigin` (text); returns `PrototypeAsset`.*

- Calls `parseProtoFile(rawRelPath)`.
- Calls `resolveProtoDir(root)`.
- Throws `PrototypeError` if the resolved is missing.
- Calls `containFile(resolved.realRoot, relPath)`.
- Calls `path.posix.extname(relPath).toLowerCase()`.
- Sets the content type to MIME_TYPES[ext] ?? "application/octet-stream.
- Sets the is html to ext === ".html" || ext === ".htm.
- Returns an object containing `body` and `contentType` if the is html is missing.
- Reads file `realFile`.
- Returns an object containing `body`, `relPath`, and `contentType`.

*Source: [prototypes.ts:999–1014](../../../../packages/studio/src/prototypes.ts#L999-L1014)*
