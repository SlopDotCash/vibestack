# Module Specification: `prototype-notes.ts`

- **Source:** `packages/vibestack/src/prototype-notes.ts` (TypeScript, rev `81ac8744e7df`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Behaviors

### `PROTOTYPE_NOTES` (exported value)

- **Author intent (jsdoc):** Where Studio keeps the notes a person leaves on a prototype, relative to the project root.
- **Contract (declared/inferred):** Returns `"prototype/.notes.json"`

**Execution sequence:**
1. Sets `PROTOTYPE_NOTES` to `"prototype/.notes.json"`.

<details>
<summary>Details & Provenance (`prototype-notes.ts:L5`, status: explained)</summary>

- Raw return type: `"prototype/.notes.json"`
- Source span: `packages/vibestack/src/prototype-notes.ts:5-5` (offsets `155..210`, hash `7243fab7b41e`)

</details>

### `pendingNotes` (exported function)

- **Author intent (jsdoc):** The notes a person left in Studio and no one has applied yet: one line each, or why Studio could not read the file. Nothing when there is no file, or no prototype directory for one, or it holds no notes.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ readonly notes: readonly string[]; } | { readonly unreadable: string; } | undefined`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(root, PROTOTYPE_NOTES)`.
2. Sets `stat` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: stat = fs.lstatSync(file).
   **On failure** (`error (error)`):
      1. Sets `code` to `(error as NodeJS.ErrnoException).code`.
      2. **If** `code === "ENOENT" || code === "ENOTDIR"`:
         1. Returns `undefined`.
      3. Returns `{ unreadable: `it cannot be read (${code ?? String(error)})` }`.
4. **If** `stat.isSymbolicLink() || !stat.isFile()`:
   1. Returns `{ unreadable: "it is not a regular file" }`.
5. Sets `text` to `undefined`.
6. **Runs protected scope** with failure handling:
   1. Mutates state: text = fs.readFileSync(file, "utf8").
   **On failure** (`error (error)`):
      1. Returns `{ unreadable: `it cannot be read (${(error as NodeJS.ErrnoException).code ?? String(error…`.
7. Sets `parsed` to `undefined`.
8. **Runs protected scope** with failure handling:
   1. Mutates state: parsed = JSON.parse(text).
   **On failure** (`any exception`):
      1. Returns `{ unreadable: "it is not valid JSON" }`.
9. Sets `notes` to `typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) && (parsed …`.
10. **If** `!Array.isArray(notes)`:
   1. Returns `{ unreadable: "it does not hold v: 1 and a notes array" }`.
11. **If** `notes.length === 0`:
   1. Returns `undefined`.
12. Returns `{ notes: notes.map((entry: unknown) => { const { file: on, note } = typeof entry === "obj…`.

<details>
<summary>Details & Provenance (`prototype-notes.ts:L8-L41`, status: explained)</summary>

- Raw return type: `{ readonly notes: readonly string[]; } | { readonly unreadable: string; } | undefined`
- Source span: `packages/vibestack/src/prototype-notes.ts:8-41` (offsets `423..2034`, hash `50d5a1829919`)

</details>

### `notesLine` (exported function)

- **Author intent (jsdoc):** What an agent is told about notes still waiting in Studio, naming the file as `shown`, or nothing when none wait.
- **Inputs:** `root: string`, `shown: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `pending`: Calls `pendingNotes(root)`. *(callee intent: The notes a person left in Studio and no one has applied yet: one line each, or why Studio could not read the file. Nothing when there is no file, or no prototype directory for one, or it holds no notes.)*
2. **If** `!pending`:
   1. Returns `undefined`.
3. **If** `"unreadable" in pending`:
   1. Returns ``Studio cannot read ${shown}: ${pending.unreadable}. Write it as {"v":1,"notes":[…]}, or …`.
4. Sets `waiting` to `pending.notes.length === 1 ? "1 note a person left in Studio waits" : `${pending.no…`.
5. Returns ``${waiting} in ${shown}: apply each to the prototype and the spec, then remove it from th…`.

<details>
<summary>Details & Provenance (`prototype-notes.ts:L44-L50`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/prototype-notes.ts:44-50` (offsets `2157..2751`, hash `2f46e2e4d87e`)

</details>

### `notesLineAbove` (exported function)

- **Author intent (jsdoc):** The notes line for the nearest directory at or above `cwd`, up to its repository's root, whose prototype/ holds notes.
- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for)** over `let dir = path.resolve(cwd); ; dir = path.dirname(dir)`:
   1. Stores as `line`: Calls `notesLine(dir, path.join(dir, PROTOTYPE_NOTES))`. *(callee intent: What an agent is told about notes still waiting in Studio, naming the file as `shown`, or nothing when none wait.)*
   2. **If** `line`:
      1. Returns `line`.
   3. **If** `fs.existsSync(path.join(dir, ".git")) || path.dirname(dir) === dir`:
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`prototype-notes.ts:L53-L59`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/prototype-notes.ts:53-59` (offsets `2879..3202`, hash `e13653a0a2a7`)

</details>
