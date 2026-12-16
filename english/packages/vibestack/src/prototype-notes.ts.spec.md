# prototype-notes.ts

*Source: [packages/vibestack/src/prototype-notes.ts](../../../../packages/vibestack/src/prototype-notes.ts) · TypeScript · rev `81ac8744e7df`*

## Overview

```mermaid
flowchart LR
    pendingNotes["pendingNotes"]
    PROTOTYPE_NOTES["PROTOTYPE_NOTES"]
    notesLine["notesLine"]
    notesLineAbove["notesLineAbove"]
    pendingNotes --> PROTOTYPE_NOTES
    notesLine --> pendingNotes
    notesLineAbove --> PROTOTYPE_NOTES
    notesLineAbove --> notesLine
```

## Behavior

### `PROTOTYPE_NOTES`

Where Studio keeps the notes a person leaves on a prototype, relative to the project root.

*Returns `"prototype/.notes.json"`.*

Sets the prototype notes (`PROTOTYPE_NOTES`) to "prototype/.notes.json".

*Source: [prototype-notes.ts:5](../../../../packages/vibestack/src/prototype-notes.ts#L5)*

### `pendingNotes(root)`

The notes a person left in Studio and no one has applied yet: one line each, or why Studio could not read the file. Nothing when there is no file, or no prototype directory for one, or it holds no notes.

*Takes `root` (text); returns `{ readonly notes: readonly string[]; } | { readonly unreadable: string; } | undefined`.*

```mermaid
flowchart TD
    s1(["pendingNotes"])
    s2["Builds path from root / PROTOTYPE_NOTES"]
    s1 --> s2
    s3["Set stat"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5{"stat.isSymbolicLink() or !stat.isFile()?"}
    s4 --> s5
    s6["Return { unreadable: it is not a regular fi…"]
    s5 -- "Yes" --> s6
    s7["Set text"]
    s5 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
    s9["Set parsed"]
    s8 --> s9
    s10["Protected scope + error handlers"]
    s9 --> s10
    s11["Set notes"]
    s10 --> s11
    s12{"the notes is not an array?"}
    s11 --> s12
    s13["Return { unreadable: it does not hold v: 1 …"]
    s12 -- "Yes" --> s13
    s14{"the notes is empty?"}
    s12 --> s14
    s15["Return undefined"]
    s14 -- "Yes" --> s15
    s16(["Return { notes: notes.map((entry: unknown)…"])
    s14 --> s16
```

- Builds a temporary path alongside the destination.
- Sets the stat to nothing (`undefined`).
- Tries the following:
  - Updates the stat to `fs.lstatSync(file)`.
  If `error (error)` occurs:
    - Sets the code to `(error as NodeJS.ErrnoException).code`.
    - Returns nothing (`undefined`) when the code is "ENOENT" or the code is "ENOTDIR", otherwise returns `{ unreadable: `it cannot be read (${code ?? String(error)})` }`.
- Returns `{ unreadable: "it is not a regular file" }` if `stat.isSymbolicLink()` or `!stat.isFile()`.
- Sets the text to nothing (`undefined`).
- Tries to updates the text to `fs.readFileSync(file, "utf8")`; if that fails, returns `{ unreadable: `it cannot be read (${(error as NodeJS.ErrnoException).code ?? String(error…`.
- Sets the parsed to nothing (`undefined`).
- Tries to updates the parsed to `JSON.parse(text)`; if that fails, returns `{ unreadable: "it is not valid JSON" }`.
- Sets the notes to whether the parsed is an object and the parsed is set and the parsed is not an array and `(parsed …`.
- Returns `{ unreadable: "it does not hold v: 1 and a notes array" }` if the notes is not an array.
- Returns nothing (`undefined`) when the notes is empty, otherwise returns an object containing `notes`, `file`, and `note`.

*Source: [prototype-notes.ts:8–41](../../../../packages/vibestack/src/prototype-notes.ts#L8-L41)*

### `notesLine(root, shown?)`

What an agent is told about notes still waiting in Studio, naming the file as `shown`, or nothing when none wait.

*Takes `root` (text) and optional `shown` (text); returns optional text.*

- Calls `pendingNotes(root)` (The notes a person left in Studio and no one has applied yet: one line each, or why Studio could not read the file. Nothing when there is no file, or no prototype directory for one, or it holds no notes.).
- Returns nothing (`undefined`) if the pending is missing.
- Returns ``Studio cannot read ${shown}: ${pending.unreadable}. Write it as {"v":1,"notes":[…]}, or …` if `"unreadable" in pending`.
- Sets the waiting to "1 note a person left in Studio waits" when the pending's notes length is 1, otherwise ``${pending.no…`.
- Returns ``${waiting} in ${shown}: apply each to the prototype and the spec, then remove it from th…`.

*Source: [prototype-notes.ts:44–50](../../../../packages/vibestack/src/prototype-notes.ts#L44-L50)*

### `notesLineAbove(cwd)`

The notes line for the nearest directory at or above `cwd`, up to its repository's root, whose prototype/ holds notes.

*Takes `cwd` (text); returns optional text.*

- For let dir = path.resolve(cwd); ; dir = path.dirname(dir):
  - Calls `notesLine(dir, path.join(dir, PROTOTYPE_NOTES))` (What an agent is told about notes still waiting in Studio, naming the file as `shown`, or nothing when none wait.).
  - Returns the line if the line exists.
  - Returns nothing (`undefined`) if `fs.existsSync(path.join(dir, ".git"))` or `path.dirname(dir)` is the directory.

*Source: [prototype-notes.ts:53–59](../../../../packages/vibestack/src/prototype-notes.ts#L53-L59)*
