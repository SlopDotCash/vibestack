# prototype-notes.ts

*Source: [packages/vibestack/src/prototype-notes.ts](../../../../packages/vibestack/src/prototype-notes.ts) · TypeScript · rev `81ac8744e7df`*

## Behavior

### `PROTOTYPE_NOTES`

Where Studio keeps the notes a person leaves on a prototype, relative to the project root.

*Returns `"prototype/.notes.json"`.*

Sets `PROTOTYPE_NOTES` to `"prototype/.notes.json"`.

*Source: [prototype-notes.ts:5](../../../../packages/vibestack/src/prototype-notes.ts#L5)*

### `pendingNotes(root)`

The notes a person left in Studio and no one has applied yet: one line each, or why Studio could not read the file. Nothing when there is no file, or no prototype directory for one, or it holds no notes.

*Takes `root` (`string`); returns `{ readonly notes: readonly string[]; } | { readonly unreadable: string; } | undefined`.*

- Calls `path.join(root, PROTOTYPE_NOTES)` (as `file`).
- Sets `stat` to `undefined`.
- **Tries the following:**
  - Updates `stat = fs.lstatSync(file)`.
  **If `error (error)` occurs:**
    - Sets `code` to `(error as NodeJS.ErrnoException).code`.
    - Returns `undefined` if `code` is "ENOENT" or `code` is "ENOTDIR".
    - Returns `{ unreadable: `it cannot be read (${code ?? String(error)})` }`.
- Returns `{ unreadable: "it is not a regular file" }` if `stat.isSymbolicLink()` or `!stat.isFile()`.
- Sets `text` to `undefined`.
- Tries to updates `text = fs.readFileSync(file, "utf8")`; if that fails, returns `{ unreadable: `it cannot be read (${(error as NodeJS.ErrnoException).code ?? String(error…`.
- Sets `parsed` to `undefined`.
- Tries to updates `parsed = JSON.parse(text)`; if that fails, returns `{ unreadable: "it is not valid JSON" }`.
- Sets `notes` to `typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) && (parsed …`.
- Returns `{ unreadable: "it does not hold v: 1 and a notes array" }` if `!Array.isArray(notes)`.
- Returns `undefined` if `notes` is empty.
- Returns `{ notes: notes.map((entry: unknown) => { const { file: on, note } = typeof entry === "obj…`.

*Source: [prototype-notes.ts:8–41](../../../../packages/vibestack/src/prototype-notes.ts#L8-L41)*

### `notesLine(root, shown?)`

What an agent is told about notes still waiting in Studio, naming the file as `shown`, or nothing when none wait.

*Takes `root` (`string`) and optional `shown` (`string`); returns `string | undefined`.*

- Calls `pendingNotes(root)` — The notes a person left in Studio and no one has applied yet: one line each, or why Studio could not read the file. Nothing when there is no file, or no prototype directory for one, or it holds no notes. (as `pending`).
- Returns `undefined` if `pending` is missing or false.
- Returns ``Studio cannot read ${shown}: ${pending.unreadable}. Write it as {"v":1,"notes":[…]}, or …` if `"unreadable" in pending`.
- Sets `waiting` to `"1 note a person left in Studio waits"` when `pending.notes.length` is `1`, otherwise ``${pending.no…`.
- Returns ``${waiting} in ${shown}: apply each to the prototype and the spec, then remove it from th…`.

*Source: [prototype-notes.ts:44–50](../../../../packages/vibestack/src/prototype-notes.ts#L44-L50)*

### `notesLineAbove(cwd)`

The notes line for the nearest directory at or above `cwd`, up to its repository's root, whose prototype/ holds notes.

*Takes `cwd` (`string`); returns `string | undefined`.*

- **For let dir = path.resolve(cwd); ; dir = path.dirname(dir):**
  - Calls `notesLine(dir, path.join(dir, PROTOTYPE_NOTES))` — What an agent is told about notes still waiting in Studio, naming the file as `shown`, or nothing when none wait. (as `line`).
  - Returns `line` if `line`.
  - Returns `undefined` if `fs.existsSync(path.join(dir, ".git"))` or `path.dirname(dir)` is `dir`.

*Source: [prototype-notes.ts:53–59](../../../../packages/vibestack/src/prototype-notes.ts#L53-L59)*
