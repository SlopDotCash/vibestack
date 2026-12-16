# explore.ts

*Source: [packages/vibestack/src/explore.ts](../../../../packages/vibestack/src/explore.ts) · TypeScript · rev `11c565fd1ca5`*

## Overview

```mermaid
flowchart LR
    offered["offered"]
    isFile["isFile"]
    pageInputsInfo["pageInputsInfo"]
    pageInputs["pageInputs"]
    makeWorkspaceLookup["makeWorkspaceLookup"]
    nonTsExploreInputs["nonTsExploreInputs"]
    explore["explore"]
    recordPreviewBuild["recordPreviewBuild"]
    previewReceipt["previewReceipt"]
    previewKey["previewKey"]
    isFreshDist["isFreshDist"]
    served["served"]
    answering["answering"]
    resolveExplorePlan["resolveExplorePlan"]
    findBombadilBin["findBombadilBin"]
    bombadil["bombadil"]
    offered --> isFile
    pageInputsInfo --> pageInputs
    pageInputsInfo --> makeWorkspaceLookup
    pageInputsInfo --> isFile
    nonTsExploreInputs --> explore
    recordPreviewBuild --> previewReceipt
    recordPreviewBuild --> previewKey
    isFreshDist --> pageInputs
    served --> answering
    served --> explore
    explore --> resolveExplorePlan
    explore --> findBombadilBin
    explore --> bombadil
    explore --> pageInputsInfo
    explore --> nonTsExploreInputs
    explore --> served
```

## Data Shapes & Contracts

### `ExplorePlan` *(Data Shape)* · [explore.ts:33–42](../../../../packages/vibestack/src/explore.ts#L33-L42)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **owner** | `ResolvedOwnerConfig` | required, read-only |
| **isTsLike** | yes/no flag | required, read-only |
| **page** | text | required, read-only |
| **specFile** | text | optional, read-only |
| **command** | text | optional, read-only |
| **script** | "start" or "dev" | optional, read-only |
| **url** | text | optional, read-only |
| **readyPath** | text | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Explored`** | type | `{ kind: "held"; actions: number } \| { kind: "broke"; properties: string[]; report: string } \| { kind: "diverged"; output: string } \| { kind: "failed"; why: string; output: string }` | [explore.ts:44–48](../../../../packages/vibestack/src/explore.ts#L44-L48) |

## Behavior

### `pageOf(root)`

*Takes `root` (text); returns optional text.*

Returns `fs.existsSync(path.join(root, "index.html")) ? "index.html" : filesUnder(root, "src").fin…`.

*Source: [explore.ts:50–52](../../../../packages/vibestack/src/explore.ts#L50-L52)*

### `checkedOnly(file)`

A package's files that only its checks or tooling read: tests, docs, lint/test configs, stories, drivers, traces, counterexamples, contracts, proofs and spec/.

*Takes `file` (text); returns yes/no flag.*

Returns whether the file is a test file or `/^(?:vitest|eslint|knip|stylelint|playwright)\.(?:config|workspace)\.…`.

*Source: [explore.ts:55–58](../../../../packages/vibestack/src/explore.ts#L55-L58)*

### `isFile(file)`

*Takes `file` (text).*

- Tries to delegates to `fs.statSync(file).isFile()`; if that fails, returns false.

*Source: [explore.ts:66](../../../../packages/vibestack/src/explore.ts#L66)*

### `makeWorkspaceLookup(realPath)`

The workspace package `name` as seen from `from`: its directory, or nothing for a package installed from a registry or not installed.

*Takes `realPath` (function returning text); returns `{ lookup: (from: string, name: string) => string | undefined; indexAncestors: (startDir: string) => void; couldExist: (name: string) => boolean; }`.*

- Sets the directory entries to `new Map<string, Set<string> | null>()`.
- Sets the scope entries to `new Map<string, Set<string> | null>()`.
- Sets the indexed ancestors to `new Set<string>()`.
- Sets the known top to `new Set<string>()`.
- Sets the known scoped to `new Set<string>()`.
- Sets the resolved entry to `new Map<string, string | null>()`.
- Helper **`readDirSet(dir, cache)`:**
  - Looks up the directory in the cache.
  - Returns the entries if the entries is present.
  - Tries to updates the entries to `new Set(fs.readdirSync(dir))`; if that fails, clears the entries.
  - Saves the directory in the cache.
  - Returns the entries.
- Helper **`indexAncestors(startDir)`:**
  - For let dir = startDir; ; dir = path.dirname(dir):
    - If the indexed ancestors already contains the directory, exits the loop.
    - Adds the directory to the indexed ancestors.
    - Builds a temporary path alongside the destination.
    - Calls `readDirSet(nm, dirEntries)`.
    - When the top exists:
      - Walks through each entry in the top:
        - When the entry starts with "@":
          - Calls `readDirSet(path.join(nm, entry), scopeEntries)`.
          - When the scoped exists:
            - Walks through each sub in the scoped:
              - Adds ``${entry}/${sub}`` to the known scoped.
        - Otherwise:
          - If the entry does not start with ".", adds the entry to the known top.
    - If the directory is `path.dirname(dir)`, exits the loop.
- Helper **`couldExist(name)`** — Returns `name.startsWith("@") ? knownScoped.has(name) : knownTop.has(name)`.
- Helper **`hasEntry(dir, name)`:**
  - Builds a temporary path alongside the destination.
  - Calls `readDirSet(nm, dirEntries)`.
  - Returns false if the top is missing.
  - If the name does not start with "@", delegates to `top.has(name)`.
  - Calls `name.indexOf("/")`.
  - Returns false if the slash is below 0.
  - Calls `name.slice(0, slash)`.
  - Returns false if the top does not contain the scope.
  - Calls `readDirSet(path.join(nm, scope), scopeEntries)`.
  - Returns whether the scoped is set and `scoped.has(name.slice(slash + 1))`.
- Helper **`lookup(from, name)`:**
  - Gets the parent directory of `from`.
  - If the indexed ancestors does not contain the start directory, calls `indexAncestors(startDir)`.
  - Returns nothing (`undefined`) if `!couldExist(name)`.
  - For let dir = startDir; ; dir = path.dirname(dir):
    - When `hasEntry(dir, name)`:
      - Builds a temporary path alongside the destination.
      - Looks up the at in the resolved entry.
      - When the target is missing:
        - When `fs.existsSync(path.join(at, "package.json"))`:
          - Calls `realPath(at)`.
          - Updates the target to `real.split(path.sep).includes("node_modules") ? null : real`.
        - Otherwise:
          - Clears the target.
        - Saves the at in the resolved entry.
      - Returns the target if the target is set.
      - Returns nothing (`undefined`) if `fs.existsSync(path.join(at, "package.json"))`.
    - Returns nothing (`undefined`) if the directory is `path.dirname(dir)`.
- Returns `lookup`, `indexAncestors`, and `couldExist`.

*Source: [explore.ts:69–139](../../../../packages/vibestack/src/explore.ts#L69-L139)*

### `offered(dir, subpath?)`

*Takes `dir` (text) and optional `subpath` (text); returns list of text.*

- Calls `manifest(dir)`.
- Helper **`leaves(value)`** — Returns whether `typeof value` is `"string" ? [value] : value` and `typeof value` is `"object" ? Object.entries…`.
- Sets the matched export to whether the subpath exists and `pkg.exports` and the package's exports is an object and `!Array.isArray(pkg.exp…`.
- Sets the entries to `leaves(matchedExport)` when the matched export is present, otherwise `leaves([pkg.exports, pkg.main…`.
- If the entries' length is missing, transforms each item of `dependencyFiles(dir, (file) => !file.startsWith("spec/"))`.
- Filters `entries.flatMap((entry) => {
    const wildcard = entry.indexOf("*");
    if (wildcard === -1) return [path.resolve(dir, entry)];
    const under = path.resolve(dir, path.dirname(entry.slice(0, wildcard + 1)));
    if (!fs.statSync(under, { throwIfNoEntry: false })?.isDirectory()) return [];
    return packageFiles(under, () => true).map((file) => path.join(under, file));
  })` to items `isFile`.

*Source: [explore.ts:144–163](../../../../packages/vibestack/src/explore.ts#L144-L163)*

### `isVitePublicBase(from, literal)`

The literal public base in Vite's exported configuration names a URL.

*Takes `from` (text) and `literal` (`RegExpMatchArray`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isVitePublicBase"])
    s2{"the literal's input is missing?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["tsApi()"]
    s2 --> s4
    s5["ts.createSourceFile(from, literal.input, ts.S…"]
    s4 --> s5
    s6["Set exported"]
    s5 --> s6
    s7["Set config"]
    s6 --> s7
    s8{"the exported exists and the exported is a c…?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10(["Return !!config && ts.isObjectLiteralExpre…"])
    s8 --> s10
```

- Returns false if the literal's input is missing.
- Calls `tsApi()`.
- Calls `ts.createSourceFile(from, literal.input, ts.ScriptTarget.Latest, false)`.
- Sets the exported to `source.statements.find(ts.isExportAssignment)?.expression`.
- Sets the config to the exported.
- When the exported exists and the exported is a call expression and the exported's expression is an identifier:
  - Sets the callee to the exported's expression text.
  - Checks whether any item in the source's statements satisfies `{ if (!ts.isImportDeclaration(stmt) || !ts.isStri…`.
  - If the is vite config exists, updates the config to `exported.arguments[0]`.
- Returns `!!config && ts.isObjectLiteralExpression(config) && config.properties.some((prop) => ts.i…`.

*Source: [explore.ts:166–183](../../../../packages/vibestack/src/explore.ts#L166-L183)*

### `reachableScriptBodies(scripts, launch?)`

What the page of the package at `root` reads, which its exploration is remembered under: the package's files but those only its checks read; each file its code or its scripts name by a path, and each directory, which Tailwind scans as text, where it lies in `project`, the project being checked, or in a package the page reads; what each workspace package its code imports, or its scripts run, offers; and, in turn, what those name, the generated modules it imports among them, or all of them where its code names none, as through an alias. A page that runs one of these tools may run any of them, as Studio's does, and reads the code of them all, as the stages do (cache.ts). An unbounded enclosing directory has no reusable fingerprint.

*Takes `scripts` (`Readonly<Record<string, string>>`) and optional `launch` (`{ readonly script?: "start" | "dev"; readonly command?: str…`); returns list of text.*

```mermaid
flowchart TD
    s1(["reachableScriptBodies"])
    s2{"the launch is missing or the launch's scrip…?"}
    s1 --> s2
    s3["Maps each item of Object.values(scripts) (S…"]
    s2 -- "Yes" --> s3
    s4["Set seen"]
    s2 --> s4
    s5["Set bodies"]
    s4 --> s5
    s6["Set queue"]
    s5 --> s6
    s7["Set enqueue(name)"]
    s6 --> s7
    s8{"launch.script?"}
    s7 --> s8
    s9["enqueue(launch.script)"]
    s8 -- "Yes" --> s9
    s10["Lists the keys of scripts"]
    s8 --> s10
    s11["For queue.length 0"]
    s10 --> s11
    s12(["Return bodies"])
    s11 --> s12
```

- If the launch is missing or the launch's script is missing and the launch's command is missing, transforms each item of `Object.values(scripts)`.
- Sets the seen to `new Set<string>()`.
- Sets the bodies to an empty list.
- Sets the queue to an empty list.
- Helper **`enqueue(name)`:**
  - Returns if the seen already contains the name or `!Object.hasOwn(scripts, name)`.
  - Adds the name to the seen.
  - Calls `String(scripts[name])`.
  - Appends the body to the bodies.
  - Appends the body to the queue.
  - For each `hook` in `[`pre${name}`, `post${name}`]`:
    - If the seen does not contain the hook and `Object.hasOwn(scripts, hook)`, calls `enqueue(hook)`.
- When `launch.script`:
  - Calls `enqueue(launch.script)`.
- Otherwise:
  - When `launch.command`:
    - Appends the launch's command to the bodies.
    - Appends the launch's command to the queue.
- Lists the keys of `scripts`.
- While the queue is non-empty:
  - Calls `queue.pop()`.
  - Walks through each name in the script names:
    - When `!(seen.has(name))`:
      - Calls `name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.
      - If `new RegExp(`(?:^|[\\s'"\`/(=,;])(?:run\\s+(?:-\\w+\\s+)*)?${escaped}(?:$|[\\s'"\`),;&|])`).test(body)`, calls `enqueue(name)`.
- Returns the bodies.

*Source: [explore.ts:194–230](../../../../packages/vibestack/src/explore.ts#L194-L230)*

### `pageInputsInfo(root, mode?, project?, launch?)`

*Takes `root` (text), optional `mode` (`TestProfile`), optional `project` (text), and optional `launch` (`{ readonly script?: "start" | "dev"; readonly command?: str…`); returns optional `{ fingerprint: string; runsTools: boolean; }`.*

- Calls `currentCheckMemo()`.
- Sets the memo key to whether `memo ? `${path.resolve(root)}\0${mode}\0${project` is `undefined ? "" : path.resolve…`.
- If the memo key exists and `memo!.pageInputs.has(memoKey)`, delegates to `memo!.pageInputs.get(memoKey)`.
- Sets the real cache to `new Map<string, string>()`.
- Helper **`realPath(target)`** — Looks up the resolved for the target in the real cache, creating one with `fs.realpathSync(target)` if absent, then returns the resolved.
- Calls `realPath(root)`.
- Sets the top to nothing (`undefined`) when the project is missing, otherwise `realPath(project)`.
- Calls `makeWorkspaceLookup(realPath)` (The workspace package `name` as seen from `from`: its directory, or nothing for a package installed from a registry or not installed.).
- Calls `indexAncestors(base)`.
- Sets the file kind to `new Map<string, "file" | "dir" | "other">()`.
- Helper **`statKind(target)`:**
  - Looks up the target in the file kind.
  - When the kind is missing:
    - Tries the following:
      - Calls `fs.statSync(target, { throwIfNoEntry: false })`.
      - Updates the kind to s?.isFile() ? "file" : s?.isDirectory() ? "dir" : "other.
      On failure:
        - Updates the kind to "other".
    - Saves the target in the file kind.
  - Returns the kind.
- Helper **`checkFile(file)`** — Returns statKind(file) === "file.
- Helper **`checkDirectory(dir)`** — Returns statKind(dir) === "dir.
- Sets the reads to `new Map<string, boolean>()`.
- Sets the read digests to `new Map<string, string>()`.
- Sets the queue to an empty list.
- Helper **`read(file, runs)`:**
  - Returns if the reads already contains the file and `reads.get(file)` or the runs is missing.
  - Saves the file in the reads.
  - If the runs exists, appends the file to the queue.
- Sets the packages to `new Set([base])`.
- Helper **`withinScope(target)`** — Returns `top === undefined || [top, ...packages].some((dir) => { const rel = path.relative(dir, ta…`.
- Sets the found to `new Map<string, string | undefined>()`.
- Sets the offered keys to `new Set<string>()`.
- Helper **`offer(dir, subpath)`:**
  - Sets the narrow to the subpath when the subpath exists and `manifest(dir).name` is "vibestack", otherwise nothing (`undefined`).
  - Sets the key to ``${dir}\0${narrow}`` when the narrow exists, otherwise the directory.
  - Returns if the offered keys already contains the key or the offered keys already contains the directory.
  - Adds the key to the offered keys.
  - When the packages does not contain the directory:
    - Adds the directory to the packages.
    - Calls `indexAncestors(dir)`.
    - Calls `read(path.join(dir, "package.json"), false)`.
  - Walks through each file in `offered(dir, narrow)`:
    - Calls `read(file, true)`.
- Sets the complete to true.
- Sets the untracked links to `new Set<string>()`.
- Helper **`onSymlink(file)`** — Calls `untrackedLinks.add(path.join(base, file))`.
- Helper **`follow(from, name, quoted, allowBare)`:**
  - Calls `quoted?.input?.slice(0, quoted.index)`.
  - Sets the css source to whether the from ends with ".css" and the before is present and `/(?:@source(?:\s+not)?\s*|\bsource…`.
  - When the css source exists and the quoted exists:
    - Calls `quoted[0].slice(1, -1)`.
    - Calls `pattern.search(/[*?{}[\]]/)`.
    - If the wildcard is at least 0, updates the name to `path.dirname(pattern.slice(0, wildcard) + "*")`.
  - Sets the bare directory to whether the name is "." or the name is ".." and the before is present and `/(?:\bfrom|\bimport|@imp…`.
  - When the css source exists or the bare directory exists or the name starts with "./" or the name starts with "../":
    - Resolves path from `path.dirname(from)` / `name`.
    - When `checkDirectory(at)`:
      - Calls `realPath(at)`.
      - Computes relative path from `dir` to `base`.
      - When the to base is not ".." and the to base does not start with `..${path.sep}` and the to base is not absolute:
        - Sets the public base to whether the directory is the base and `/^vite\.config\.[cm]?[jt]s$/.test(path.basename(from))` and the quoted exists and `…`.
        - If the public base is missing, updates the complete to false.
      - Otherwise:
        - When `withinScope(dir)`:
          - Removes the at from the untracked links.
          - Walks through each `f` in `packageFiles(dir, () => true, { onSymlink: () => { complete…`:
            - Calls `realPath(path.join(dir, f))`.
            - When `withinScope(scanned)`:
              - Joins `path.relative(base, scanned).split(path.sep)` with "/".
              - If the css source exists or the own starts with "../" or `!checkedOnly(own)`, calls `read(scanned, false)`.
    - Sets the file to nothing (`undefined`).
    - When `checkFile(at)`:
      - Updates the file to the at.
    - Otherwise:
      - Sets the ts swap to `at.replace(/\.([cm]?)js(x?)$/, ".$1ts$2")` when `/\.([cm]?)js(x?)$/.test(at)`, otherwise nothing (`undefined`).
      - When the ts swap exists and `checkFile(tsSwap)`:
        - Updates the file to the ts swap.
      - Otherwise:
        - For let i = 1; i < SUFFIXES.length; i++:
          - Sets the candidate to `at + SUFFIXES[i]`.
          - When `checkFile(candidate)`:
            - Updates the file to the candidate.
            - Exits the loop.
    - When the file exists:
      - Calls `realPath(file)`.
      - If `withinScope(resolvedFile)`, calls `read(resolvedFile, true)`.
    - Returns.
  - Returns if the allow bare is missing.
  - Sets the package to `name.match(BARE)?.[1]`.
  - Returns if the package is missing.
  - Gets the parent directory of `from`.
  - Calls `indexAncestors(fromDir)`.
  - Returns if `!couldExist(pkg)`.
  - Sets the looked to ``${fromDir}\0${pkg}``.
  - If the found does not contain the looked, saves the looked in the found.
  - Looks up the looked in the found.
  - When the directory exists:
    - Calls `name.slice(pkg.length)`.
    - Calls `offer(dir, rest.startsWith("/") ? `.${rest}` : undefined)`.
- Walks through each file in `packageFiles(base, (file) => !checkedOnly(file) && !file.st…`:
  - Calls `read(path.join(base, file), true)`.
- Calls `manifest(base)`.
- Sets the words to `new Set(reachableScriptBodies(own.scripts ?? {}, launch).flatMap((script) => script…`.
- Walks through each word in the words:
  - If the word starts with "./" or the word starts with "../", calls `follow(path.join(base, "package.json"), word)`.
- Walks through each name in `Object.keys({ ...own.dependencies, ...own.devDependencies })`:
  - Calls `workspacePackage(path.join(base, "package.json"), name)`.
  - Sets `{ bin }` to `manifest(dir)` when the directory exists, otherwise an empty object.
  - If the directory exists and `(typeof bin === "string" ? [name.split("/").pop()!] : Object.keys(bin ?? {})).some((command) => words.has(command))`, calls `offer(dir)`.
- Sets the tools to `new Set(toolScripts().map((tool) => realPath(tool)))`.
- Calls `otherToolBuild()`.
- Sets the built to `other?.scripts` (falling back to `new Set<string>()`).
- Helper **`isRuntimeTool(file)`** — Delegates to `RUNTIME_TOOL_RE.test(file.replaceAll("\\", "/"))`.
- Helper **`isTool(file)`** — Returns whether the tools already contains the file or the built already contains the file and the file is not a runtime tool.
- Sets the next to 0.
- Helper **`walk()`:**
  - For ; complete && next < queue.leng…; next++:
    - Sets the target to the entry for the next in queue.
    - When the target is not a tool and `NAMES_PATHS.test(target)` and `path.basename(target)` is not "package.json":
      - Calls `readFileWithDigest(target)`.
      - Saves the target in the read digests.
      - Sets the allow bare to whether the target does not end with ".json" or `path.basename(target).startsWith("tsconfig")`.
      - Walks through each match in `text.matchAll(QUOTED)`:
        - Calls `follow(target, match[2], match, allowBare)`.
- Calls `walk()`.
- When the complete is missing:
  - If the memo key exists, saves the memo key in `memo!.pageInputs`.
  - Returns nothing (`undefined`).
- Builds a temporary path alongside the destination.
- When `checkDirectory(gen)` and `![...reads.keys()].some((file) => path.dirname(file) === gen)`:
  - Walks through each `e` in `fs.readdirSync(gen, { withFileTypes: true })`:
    - If `e.isFile()` and its name does not end with ".qnt", calls `read(path.join(gen, e.name), true)`.
  - Calls `walk()`.
- When the complete is missing or `untrackedLinks.size`:
  - If the memo key exists, saves the memo key in `memo!.pageInputs`.
  - Returns nothing (`undefined`).
- Checks whether any item in `[...built]` satisfies the tool is not a runtime tool and the reads already contains the tool.
- Sets the built bytes to `other!.digest()` when the runs built exists, otherwise nothing (`undefined`).
- When the runs built exists and the built bytes is missing:
  - If the memo key exists, saves the memo key in `memo!.pageInputs`.
  - Returns nothing (`undefined`).
- Sets the runs tools to `runsBuilt || [...tools].some((tool) => !isRuntimeTool(tool) && reads.has(tool))`.
- Calls `createHash("sha256").update(JSON.stringify(["page-v3", pageEnvironment(), process.versi…`.
- Walks through each entry (`name` and `file`) in `[...reads.keys()].filter((file) => !isTool(file)).map((file…`:
  - Calls `hash.update(`${name}\0${readDigests.get(file) ?? fileDigest(file)}\0`)`.
- Calls `packageManager(root)`.
- If the lock exists, calls `hash.update(lockSliceDigest(lock, [...packages]))`.
- Sets the result to `{ fingerprint: hash.digest("hex"), runsTools }`.
- If the memo key exists, saves the memo key in `memo!.pageInputs`.
- Returns the result.

*Source: [explore.ts:232–426](../../../../packages/vibestack/src/explore.ts#L232-L426)*

### `pageInputs(root, mode?, project?)`

*Takes `root` (text), optional `mode` (`TestProfile`), and optional `project` (text); returns optional text.*

Returns `pageInputsInfo(root, mode, project)?.fingerprint`.

*Source: [explore.ts:428–430](../../../../packages/vibestack/src/explore.ts#L428-L430)*

### `explored(status, stdout, stderr, replay)`

What a run of Bombadil found, from its exit status and what it printed: an exploration that took no action held nothing, and a replay that could not follow its trace has diverged from the page.

*Takes `status` (number), `stdout` (text), `stderr` (text), and `replay` (yes/no flag); returns `Explored`.*

```mermaid
flowchart TD
    s1(["explored"])
    s2["Splits ${stdout}\n${stderr}.replace(COLOUR, )…"]
    s1 --> s2
    s3["Filters lines ((l) = /^\d\d:\d\d\.\d{3} /.tes…"]
    s2 --> s3
    s4["Joins lines.filter((l) = l.trim()).slice(-40)…"]
    s3 --> s4
    s5["Set overlay"]
    s4 --> s5
    s6{"the replay is missing and the overlay excee…?"}
    s5 --> s6
    s7["Return { kind: failed, why: the page showed…"]
    s6 -- "Yes" --> s7
    s8{"the status is 0 and the replay exists or ac…?"}
    s6 --> s8
    s9["Return { kind: held, actions: actions.lengt…"]
    s8 -- "Yes" --> s9
    s10{"the status is 0?"}
    s8 --> s10
    s11["Return { kind: failed, why: Bombadil took n…"]
    s10 -- "Yes" --> s11
    s12["lines.flatMap((l) = l.match(/^(\S+) was viola…"]
    s10 --> s12
    s13{"the status is 2 and properties.length?"}
    s12 --> s13
    s14["Finds the index in lines ((l) = /^\S+ was v…"]
    s13 -- "Yes" --> s14
    s15{"/failed to locate chromium/.test(tail)?"}
    s13 --> s15
    s16["Return { kind: failed, why: Bombadil found …"]
    s15 -- "Yes" --> s16
    s17{"the replay exists and /reproduction and ori…?"}
    s15 --> s17
    s18["Return { kind: diverged, output: tail }"]
    s17 -- "Yes" --> s18
    s19(["Return { kind: failed, why: /stalled/i.tes…"])
    s17 --> s19
```

- Splits ``${stdout}\n${stderr}`.replace(COLOUR, "")` on "\n".
- Filters the lines to items where `/^\d\d:\d\d\.\d{3} /.test(l)`.
- Joins `lines.filter((l) => l.trim()).slice(-40)` with "\n".
- Sets the overlay to `actions.filter((l) => /content: "[^"]*node_modules\/[^"]*:\d+:\d+"\)$/.test(l)).len…`.
- Returns a `"failed"` record with `why` if the replay is missing and the overlay exceeds 0 and `overlay * 2` is at least the actions' length.
- Returns a `"held"` record with `actions` if the status is 0 and the replay exists or `actions.length`.
- Returns a `"failed"` record with `why` if the status is 0.
- Calls `lines.flatMap((l) => l.match(/^(\S+) was violated:$/)?.slice(1) ?? [])`.
- When the status is 2 and `properties.length`:
  - Finds the position in the lines where `/^\S+ was violated:$/.test(l)`.
  - Finds the position in the lines `(l, i) => i > from && /^(?:Test|Reproduction) finished/.tes…`.
  - Trims whitespace from `lines.slice(from, to < 0 ? undefined : to).join("\n")`.
  - Calls `actions.slice(-15)`.
  - Sets the before to whether the actions' length exceeds `last.length ? [`… ${actions.length - last.length} actions before t…`.
  - Returns a `"broke"` record with `properties`.
- Returns a `"failed"` record with `why` if `/failed to locate chromium/.test(tail)`.
- Returns a `"diverged"` record with `output` when the replay exists and `/reproduction and original test diverged!/.test(tail)`, otherwise returns a `"failed"` record with `why`.

*Source: [explore.ts:436–458](../../../../packages/vibestack/src/explore.ts#L436-L458)*

### `MISSING_BOMBADIL_MESSAGE`

*Returns `"@antithesishq/bombadil is not installed (add it to devDependencies to enable browser exploration)"`.*

Sets the missing bombadil message (`MISSING_BOMBADIL_MESSAGE`) to @antithesishq/bombadil is not installed (add it to devDependencies to enable brows….

*Source: [explore.ts:460–461](../../../../packages/vibestack/src/explore.ts#L460-L461)*

### `findBombadilBin(ownerDir, projectDir?)`

*Takes `ownerDir` (text) and optional `projectDir` (text); returns optional text.*

Returns `findBin("bombadil", ownerDir)` (falling back to whether `(projectDir` is not `ownerDir ? findBin("bombadil", projectDi…`).

*Source: [explore.ts:463–467](../../../../packages/vibestack/src/explore.ts#L463-L467)*

### `resolveExplorePlan(directory, checking?, ownerOverride?)`

*Takes `directory` (text), optional `checking` (text), and optional `ownerOverride` (`ResolvedOwnerConfig`); returns optional `ExplorePlan`.*

```mermaid
flowchart TD
    s1(["resolveExplorePlan"])
    s2["Resolves path from directory"]
    s1 --> s2
    s3["Resolves path from checking"]
    s2 --> s3
    s4["Set owner"]
    s3 --> s4
    s5{"the owner override exists?"}
    s4 --> s5
    s6["owner = ownerOverride"]
    s5 -- "Yes" --> s6
    s7["Set is ts like"]
    s5 --> s7
    s8["Set explore config"]
    s7 --> s8
    s9["Set studio dev"]
    s8 --> s9
    s10["Protected scope + error handlers"]
    s9 --> s10
    s11["Set page"]
    s10 --> s11
    s12{"the page is missing?"}
    s11 --> s12
    s13["Return undefined"]
    s12 -- "Yes" --> s13
    s14["Set spec file"]
    s12 --> s14
    s15["Set script"]
    s14 --> s15
    s16["Set command"]
    s15 --> s16
    s17{"exploreCfg?.command?"}
    s16 --> s17
    s18["command = exploreCfg.command"]
    s17 -- "Yes" --> s18
    s19(["Return { owner, isTsLike, page, ...(specFi…"])
    s17 --> s19
```

- Resolves path from `directory`.
- Resolves path from `checking`.
- Sets the owner to nothing (`undefined`).
- When the owner override exists:
  - Updates the owner to the owner override.
- Otherwise:
  - Joins `path.relative(projectDir, ownerDir).split(path.sep)` with "/".
  - Sets the within to whether the direction is not ".." and the direction does not start with "../" and the direction is not absolute.
  - Updates the owner to whether `within ? ownerConfigFor(projectDir, rel` is `"." ? "" : rel)…`.
- Sets the is ts like to owner.lang === "vibelang" || owner.lang === "ts.
- Sets the explore config to the owner's explore.
- Sets the studio dev to nothing (`undefined`).
- Tries to updates the studio dev to `loadConfig(projectDir).studio.dev`; if that fails, updates the studio dev to nothing (`undefined`).
- Sets the page to `exploreCfg?.page ?? pageOf(ownerDir) ?? (!isTsLike ? NON_TS_PAGE_CANDIDATES.find((c…`.
- Returns nothing (`undefined`) if the page is missing.
- Sets the spec file to `exploreCfg?.spec` (falling back to `(isFile(path.join(ownerDir, SPECIFICATION)) ? SPECIFICATION : i…`).
- Sets the script to nothing (`undefined`).
- Sets the command to nothing (`undefined`).
- When `exploreCfg?.command`:
  - Updates the command to the explore config's command.
- Otherwise:
  - When the is ts like is missing and the owner's stages explore is "auto" and `!exploreCfg?.url` and the studio dev exists:
    - Updates the command to the studio dev.
  - Otherwise:
    - When the is ts like exists:
      - Updates the script to `appScript(ownerDir)`.
      - If the script exists, updates the command to ``${packageManager(ownerDir).name} run ${script}``.
- Returns an object containing `owner`, `page`, `specFile`, and `command`.

*Source: [explore.ts:469–522](../../../../packages/vibestack/src/explore.ts#L469-L522)*

### `isExploreExcludedPath(relPosix)`

*Takes `relPosix` (text); returns yes/no flag.*

Calls `relPosix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "")`, then returns whether `/(?:^|\/)tests\/.*\.rs$/.test(norm)` or `/(?:^|\/)bin\/driver[^/]*\.rs$/.test(norm)` or `/(?:…`.

*Source: [explore.ts:537–546](../../../../packages/vibestack/src/explore.ts#L537-L546)*

### `nonTsExploreInputs(ownerDir, plan, mode)`

*Takes `ownerDir` (text), `plan` (`ExplorePlan`), and `mode` (`TestProfile`); returns optional text.*

- Calls `getTarget(plan.owner.lang)`.
- Calls `backend?.exploreFingerprint?.(ownerDir, mode)`.
- Returns nothing (`undefined`) if `backend?.exploreFingerprint` or the plan's owner language is "rust" and the compiled is missing.
- Sets the skip dirs to `new Set<string>([...EXPLORE_SKIP_DIRS, ...(backend?.ignoreDirs ?? [])])`.
- Sets the manifests to `new Set<string>([ ...EXPLORE_MANIFEST_NAMES, ...(backend?.manifestFiles ?? []), ...…`.
- Sets the exts to `new Set<string>([ ".rs", ".py", ".pyi", ".sol", ".swift", ".kt", ".html", ".htm", "…`.
- Calls `createHash("sha256").update(JSON.stringify([ "explore-polyglot-v3", compiled, targetEnv…`.
- Sets the files to `new Set<string>()`.
- Sets the linked to false.
- Calls `collectOwnerFiles( ownerDir, skipDirs, (name) => manifests.has(name) || exts.has(path.e…`.
- Returns nothing (`undefined`) if the linked exists.
- Walks through each abs in the collected:
  - Joins `path.relative(ownerDir, abs).split(path.sep)` with "/".
  - If `!(isExploreExcludedPath(rel))`, adds the abs to the files.
- When `plan.specFile`:
  - Builds a temporary path alongside the destination.
  - If the abs spec is a file, adds the abs spec to the files.
- When `plan.page` and `!/^https?:\/\//.test(plan.page)` and the plan's page does not start with "/":
  - Builds a temporary path alongside the destination.
  - When the abs page is a file:
    - Adds the abs page to the files.
    - Gets the parent directory of `absPage`.
    - Joins `path.relative(ownerDir, pageDir).split(path.sep)` with "/".
    - When the direction page directory exists and the direction page directory is not "." and the direction page directory does not start with "..":
      - Walks through each direction in `filesUnder(ownerDir, relPageDir)`:
        - Builds a temporary path alongside the destination.
        - If the abs is a file, adds the abs to the files.
- Walks through each sub in `["static", "templates", "public", "web"]`:
  - Builds a temporary path alongside the destination.
  - When `fs.statSync(subDir, { throwIfNoEntry: false })?.isDirectory()`:
    - Walks through each direction in `filesUnder(ownerDir, sub)`:
      - Builds a temporary path alongside the destination.
      - If the abs is a file, adds the abs to the files.
- Returns nothing (`undefined`) if the files' size is missing.
- Walks through each file in `[...files].sort()`:
  - Calls `hash.update(`${path.relative(ownerDir, file).split(path.sep).join("/")}\0${fileDigest(f…`.
- Delegates to `hash.digest("hex")`.

*Source: [explore.ts:548–623](../../../../packages/vibestack/src/explore.ts#L548-L623)*

### `bombadil(root, bombadilExe, origin, how, output, tmpDir, specFile?, signal?)`

One `bombadil browser test` of `origin`: a bounded exploration, or the replay of a saved trace.

*Takes `root` (text), `bombadilExe` (text), `origin` (text), `how` (`{ seconds: number } | { reproduce: string }`), `output` (text), `tmpDir` (text), optional `specFile` (text), and optional `signal` (`AbortSignal`); asynchronously returns `Explored`.*

```mermaid
flowchart TD
    s1(["bombadil"])
    s2{"signal?.aborted?"}
    s1 --> s2
    s3["Return { kind: failed, why: aborted, output…"]
    s2 -- "Yes" --> s3
    s4["Set specification"]
    s2 --> s4
    s5["Set arguments"]
    s4 --> s5
    s6["Set browser"]
    s5 --> s6
    s7["Protected scope + error handlers"]
    s6 --> s7
    s8{"signal?.aborted?"}
    s7 --> s8
    s9["Return { kind: failed, why: aborted, output…"]
    s8 -- "Yes" --> s9
    s10["Creates directory tmpDir"]
    s8 --> s10
    s11["exec(bombadilExe, args, root, { ...process.en…"]
    s10 --> s11
    s12(["Return r.stopped ? { kind: failed, why: r.…"])
    s11 --> s12
```

- Returns a `"failed"` record with `why` and `output` if `signal?.aborted`.
- Sets the specification to `[specFile]` when the spec file exists and `fs.existsSync(path.join(root, specFile))`, otherwise an empty list.
- Sets the arguments to `["browser", "test", origin, ...specification, "--headless", "--no-sandbox", "--inst…`.
- Sets the browser to nothing (`undefined`).
- Tries to updates the browser to `await chromiumForExplore()`; if that fails, returns a `"failed"` record with `why` and `output`.
- Returns a `"failed"` record with `why` and `output` if `signal?.aborted`.
- Creates directory `tmpDir`.
- Awaits `exec(bombadilExe, args, root, { ...process.env, NO_COLOR: "1", TMPDIR: tmpDir, TMP: tmp…`.
- Returns `r.stopped ? { kind: "failed", why: r.stopped, output: `${r.stdout}${r.stderr}`.trim().spl…`.

*Source: [explore.ts:626–638](../../../../packages/vibestack/src/explore.ts#L626-L638)*

### `newestMtimeIn(dir, limitMs)`

*Takes `dir` (text) and `limitMs` (number); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["newestMtimeIn"])
    s2["fs.statSync(dir, { throwIfNoEntry: false })"]
    s1 --> s2
    s3{"the directory stat exists and the directory…?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5["Set entries"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7["For each entry in entries"]
    s6 --> s7
    s8(["Return true"])
    s7 --> s8
```

- Calls `fs.statSync(dir, { throwIfNoEntry: false })`.
- Returns false if the directory stat exists and the directory stat's mtime milliseconds exceeds the limit milliseconds.
- Sets the entries to nothing (`undefined`).
- Tries to updates the entries to `fs.readdirSync(dir, { withFileTypes: true })`; if that fails, returns true.
- Walks through each entry in the entries:
  - When `!(entry.name === "node_modules" || entry.name === "dist" || entry.name === ".cache" || entry.name === ".spec-cache" || entry.name === ".turbo")`:
    - Builds a temporary path alongside the destination.
    - Returns false if `entry.isSymbolicLink()`.
    - When `entry.isDirectory()`:
      - Returns false if `!newestMtimeIn(full, limitMs)`.
    - Otherwise:
      - When `entry.isFile()`:
        - Calls `fs.statSync(full, { throwIfNoEntry: false })`.
        - Returns false if the stat exists and the stat's mtime milliseconds exceeds the limit milliseconds.
- Returns true.

*Source: [explore.ts:640–657](../../../../packages/vibestack/src/explore.ts#L640-L657)*

### `viteConfigHasDevHooks(root)`

*Takes `root` (text); returns yes/no flag.*

- Walks through each name in `["vite.config.ts", "vite.config.js", "vite.config.mts", "vi…`:
  - Builds a temporary path alongside the destination.
  - Tries the following:
    - Reads file `full`.
    - Returns true if `/\b(?:proxy|configureServer)\b/.test(text)`.
    On failure: handles it with ``.
- Returns false.

*Source: [explore.ts:659–668](../../../../packages/vibestack/src/explore.ts#L659-L668)*

### `previewReceipt(root)`

*Takes `root` (text).*

Builds a temporary path alongside the destination.

*Source: [explore.ts:670](../../../../packages/vibestack/src/explore.ts#L670)*

### `previewKey(root, inputs)`

*Takes `root` (text) and `inputs` (text); returns text.*

Serializes `[inputs, hashAssetDirectory(path.join(root, "dist")).hash]` to JSON.

*Source: [explore.ts:672–674](../../../../packages/vibestack/src/explore.ts#L672-L674)*

### `recordPreviewBuild(root, before)`

*Takes `root` (text) and `before` (text).*

If `isFile(path.join(root, "dist", "index.html"))` and the before is `pageInputs(root)`, calls `writeWhole(previewReceipt(root), previewKey(root, before))`.

*Source: [explore.ts:676–680](../../../../packages/vibestack/src/explore.ts#L676-L680)*

### `isFreshDist(root)`

*Takes `root` (text); returns yes/no flag.*

- Returns false if the process's environment vibestack explore dev is "1".
- Returns false if `viteConfigHasDevHooks(root)`.
- Builds a temporary path alongside the destination.
- Calls `fs.statSync(distIndex, { throwIfNoEntry: false })`.
- Returns false if `!distStat?.isFile()` or `!isFile(previewReceipt(root))`.
- Sets the dist mtime to the dist stat's mtime milliseconds.
- Walks through each name in `["index.html", "package.json", "tsconfig.json", "vite.confi…`:
  - Calls `fs.statSync(path.join(root, name), { throwIfNoEntry: false })`.
  - Returns false if the stat exists and the stat's mtime milliseconds exceeds the dist mtime.
- Calls `packageManager(root)`.
- When the lock exists:
  - Calls `fs.statSync(lock, { throwIfNoEntry: false })`.
  - Returns false if the lock stat exists and the lock stat's mtime milliseconds exceeds the dist mtime.
- Walks through each subdir in `["src", "gen", "public"]`:
  - Builds a temporary path alongside the destination.
  - Returns false if `fs.existsSync(full)` and `!newestMtimeIn(full, distMtime)`.
- Walks through each item in `workspacePackages(root)`:
  - When the name is not ".":
    - Calls `fs.statSync(path.join(directory, "package.json"), { throwIfNoEntry: false })`.
    - Returns false if the package stat exists and the package stat's mtime milliseconds exceeds the dist mtime.
    - Walks through each subdir in `["src", "dist", "gen", "generated"]`:
      - Builds a temporary path alongside the destination.
      - Returns false if `fs.existsSync(full)` and `!newestMtimeIn(full, distMtime)`.
- Tries the following:
  - Calls `pageInputs(root)`.
  - Returns whether the inputs is present and `fs.readFileSync(previewReceipt(root), "utf8")` is `previewKey(root…`.
  On failure:
    - Returns false.

*Source: [explore.ts:682–717](../../../../packages/vibestack/src/explore.ts#L682-L717)*

### `nodeBinPath(root)`

*Takes `root` (text); returns text.*

```mermaid
flowchart TD
    s1(["nodeBinPath"])
    s2["Set bins"]
    s1 --> s2
    s3["For let dir = path.resolve(root); ; dir = pat…"]
    s2 --> s3
    s4["Set existing"]
    s3 --> s4
    s5(["Return bins.length ? [...bins, ...(existin…"])
    s4 --> s5
```

- Sets the bins to an empty list.
- For let dir = path.resolve(root); ; dir = path.dirname(dir):
  - Builds a temporary path alongside the destination.
  - If `fs.existsSync(candidate)`, appends the candidate to the bins.
  - Gets the parent directory of `dir`.
  - If the parent is the directory, exits the loop.
- Sets the existing to process.env.PATH ?? ".
- Returns `bins.length ? [...bins, ...(existing ? [existing] : [])].join(path.delimiter) : existing`.

*Source: [explore.ts:719–729](../../../../packages/vibestack/src/explore.ts#L719-L729)*

### `resolveViteServeCommand(root, script)`

*Takes `root` (text) and `script` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveViteServeCommand"])
    s2["Set scripts"]
    s1 --> s2
    s3{"the scripts is missing or scripts[pre${scri…?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set raw"]
    s3 --> s5
    s6{"the raw is not a string?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8["Trims whitespace from raw"]
    s6 --> s8
    s9{"/[;&/()$\r\n']/.test(trimmed)?"}
    s8 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11["/^(?:(?:pnpm\s+exec/npx)\s+)?vite(?:\s+(.*))?…"]
    s9 --> s11
    s12{"the match is missing?"}
    s11 --> s12
    s13["Return undefined"]
    s12 -- "Yes" --> s13
    s14["findBin(vite, root)"]
    s12 --> s14
    s15{"the vite bin is missing?"}
    s14 --> s15
    s16["Return undefined"]
    s15 -- "Yes" --> s16
    s17["quoteCommandBin(viteBin)"]
    s15 --> s17
    s18{"the quoted bin is missing?"}
    s17 --> s18
    s19["Return undefined"]
    s18 -- "Yes" --> s19
    s20["Set rest"]
    s18 --> s20
    s21["Set is plain dev"]
    s20 --> s21
    s22{"the is plain dev exists and the root is fre…?"}
    s21 --> s22
    s23["Return ${quotedBin} preview --host 127.0.0.…"]
    s22 -- "Yes" --> s23
    s24(["Return rest ? ${quotedBin} ${rest} : quote…"])
    s22 --> s24
```

- Sets the scripts to `manifest(root).scripts`.
- Returns nothing (`undefined`) if the scripts is missing or `scripts[`pre${script}`]` is not undefined or `scripts[`post${script}`]` is not undefined.
- Sets the raw to the entry for the script in scripts.
- Returns nothing (`undefined`) if the raw is not a string.
- Trims whitespace from `raw`.
- Returns nothing (`undefined`) if `/[;&|<>()$`\r\n"']/.test(trimmed)`.
- Calls `/^(?:(?:pnpm\s+exec|npx)\s+)?vite(?:\s+(.*))?$/.exec(trimmed)`.
- Returns nothing (`undefined`) if the match is missing.
- Calls `findBin("vite", root)`.
- Returns nothing (`undefined`) if the vite bin is missing.
- Calls `quoteCommandBin(viteBin)`.
- Returns nothing (`undefined`) if the quoted bin is missing.
- Sets the rest to match[1]?.trim() ?? ".
- Sets the is plain dev to whether the rest is missing or `(/^--(?:host|port|strictPort|open|clearScreen)\b/.test(rest) && !/(?:^|\s)…`.
- Returns ``${quotedBin} preview --host 127.0.0.1 --port 0 --strictPort=false`` when the is plain dev exists and the root is fresh dist, otherwise returns `rest ? `${quotedBin} ${rest}` : quotedBin`.

*Source: [explore.ts:731–750](../../../../packages/vibestack/src/explore.ts#L731-L750)*

### `answering(origin, ended, cancelled?, launch?)`

`origin` at the loopback address that first answers it over HTTP, or nothing if none does within `ANSWERS_WITHIN` or before `ended`. `localhost` names both 127.0.0.1 and [::1], and Chrome tries [::1] first: a server listening on 127.0.0.1 alone is reached through `localhost` only while no other process holds its port on [::1].

*Takes `origin` (text), `ended` (async any value), optional `cancelled` (`AbortSignal`), and optional `launch` (`{ url?: string; readyPath?: string }`); asynchronously returns optional text.*

```mermaid
flowchart TD
    s1(["answering"])
    s2["Set at(host)"]
    s1 --> s2
    s3["Set addresses"]
    s2 --> s3
    s4["Set done"]
    s3 --> s4
    s5["void ended.then(() = done.abort())"]
    s4 --> s5
    s6["AbortSignal.any([done.signal, AbortSignal.tim…"]
    s5 --> s6
    s7["Set answers(address)"]
    s6 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
```

- Helper **`at(host)`** — Returns `Object.assign(new URL(origin), { hostname: host }).href`.
- Sets the addresses to `["127.0.0.1", "[::1]"].map(at)` when `new URL(origin).hostname` is "localhost", otherwise `[origin]`.
- Sets the done to `new AbortController()`.
- Reads `void ended.then(() => done.abort())`.
- Calls `AbortSignal.any([done.signal, AbortSignal.timeout(launch?.url ? SAYS_WHERE_WITHIN : ANS…`.
- Helper **`answers(address)`:**
  - For ; ; :
    - Tries the following:
      - Sets the probe to `new URL(launch.readyPath, address)` when `launch?.readyPath`, otherwise the address.
      - Awaits `fetch(probe, { redirect: "manual", signal })`.
      - Awaits `response.body?.cancel()`.
      - Returns the address if `!(launch?.url || launch?.readyPath)` or the response's status is below 500.
      - Reads `new Promise((resolve) => setTimeout(resolve, 100))`.
      If `error (error)` occurs:
        - Throws `error` if `signal.aborted`.
        - Reads `new Promise((resolve) => setTimeout(resolve, 100))`.
- Tries the following:
  - Delegates to `Promise.any(addresses.map(answers))`.
  On failure:
    - Returns nothing (`undefined`).
  Always afterwards: calls `done.abort()`.

*Source: [explore.ts:757–780](../../../../packages/vibestack/src/explore.ts#L757-L780)*

### `resolveDirectPythonCommand(command, root)`

*Takes `command` (text) and `root` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveDirectPythonCommand"])
    s2["Trims whitespace from command"]
    s1 --> s2
    s3{"/[;&/()$\r\n']/.test(trimmed)?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["/^((?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)uv\s+ru…"]
    s3 --> s5
    s6{"the match is missing?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8["Set [, envPrefix, tool, rest]"]
    s6 --> s8
    s9["Builds path from root / .venv / process.platf…"]
    s8 --> s9
    s10["Set candidates"]
    s9 --> s10
    s11["Finds the matching item in candidates.map((na…"]
    s10 --> s11
    s12{"the exe is missing?"}
    s11 --> s12
    s13["Return undefined"]
    s12 -- "Yes" --> s13
    s14["quoteCommandBin(exe)"]
    s12 --> s14
    s15(["Return quoted ? ${envPrefix}${quoted} ${re…"])
    s14 --> s15
```

- Trims whitespace from `command`.
- Returns nothing (`undefined`) if `/[;&|<>()$`\r\n"']/.test(trimmed)`.
- Calls `/^((?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)uv\s+run(?:\s+--no-sync)?\s+(python3?|uvicorn)\s+…`.
- Returns nothing (`undefined`) if the match is missing.
- Sets `[, envPrefix, tool, rest]` to the match.
- Builds a temporary path alongside the destination.
- Sets the candidates to `[`${tool}.exe`]` when the process' platform is "win32", otherwise whether the tool is `"python" ? ["python", "py…`.
- Finds the entry in `candidates.map((name) => path.join(binDir, name))` where `fs.existsSync(candidate)`.
- Returns nothing (`undefined`) if the exe is missing.
- Calls `quoteCommandBin(exe)`.
- Returns `quoted ? `${envPrefix}${quoted} ${rest}` : undefined`.

*Source: [explore.ts:782–796](../../../../packages/vibestack/src/explore.ts#L782-L796)*

### `served(root, launch, checking, explore, onFailed, signal?)`

Run the package's app script or configured explore command until it serves, explore it, and stop it.

*Takes `root` (text), `launch` (`{ command: string; script?: "start" | "dev"; url?: string; …`), `checking` (text), `explore` (function returning async `T`), `onFailed` (function returning `T`), and optional `signal` (`AbortSignal`); asynchronously returns `T`.*

```mermaid
flowchart TD
    s1(["served"])
    s2{"signal?.aborted?"}
    s1 --> s2
    s3["onFailed({ kind: failed, why: aborted, outp…"]
    s2 -- "Yes" --> s3
    s4["Set command"]
    s2 --> s4
    s5["Set direct vite"]
    s4 --> s5
    s6["Set direct python"]
    s5 --> s6
    s7["Set direct cargo"]
    s6 --> s7
    s8["Set environment"]
    s7 --> s8
    s9["startGroup(directVite ?? directPython ?? dire…"]
    s8 --> s9
    s10["app.child.stdin.end()"]
    s9 --> s10
    s11["Set said"]
    s10 --> s11
    s12["Set error"]
    s11 --> s12
    s13["Set readers"]
    s12 --> s13
    s14["Set onAbort()"]
    s13 --> s14
    s15["signal?.addEventListener(abort, onAbort, { on…"]
    s14 --> s15
    s16["Guaranteed cleanup block"]
    s15 --> s16
```

- If `signal?.aborted`, delegates to `onFailed({ kind: "failed", why: "aborted", output: "" })`.
- Sets the command to the launch's command.
- Sets the direct vite to `resolveViteServeCommand(root, launch.script)` when `launch.script`, otherwise nothing (`undefined`).
- Sets the direct python to `resolveDirectPythonCommand(launch.command, root)` when the direct vite is missing, otherwise nothing (`undefined`).
- Sets the direct cargo to whether the direct vite is missing and `!directPython ? await resolveDirectCargoCommand(launch.command, root…`.
- Sets the environment to an object containing `FORCE_COLOR`, `NO_COLOR`, `BROWSER`, and `SPEC_TESTS`.
- Calls `startGroup(directVite ?? directPython ?? directCargo ?? launch.command, root, env)`.
- Calls `app.child.stdin.end()`.
- Sets the said to an empty list.
- Sets the error to nothing (`undefined`).
- Sets the readers to an empty list.
- Helper **`onAbort()`** — Reads `void app.stop()`.
- Calls `signal?.addEventListener("abort", onAbort, { once: true })`.
- Runs with guaranteed cleanup:
  - Sets the origin to `new Promise<string | undefined>((resolve) => { if (signal?.aborted) { resolve(undef…`.
  - If `signal?.aborted`, delegates to `onFailed({ kind: "failed", why: "aborted", output: "" })`.
  - If the origin is missing, delegates to `onFailed({ kind: "failed", why: `\`${command}\` printed no http://localhost address ${e…`.
  - Awaits `answering(origin, app.closed, signal, launch)` (`origin` at the loopback address that first answers it over HTTP, or nothing if none does within `ANSWERS_WITHIN` or before `ended`. `localhost` names both 127.0.0.1 and [::1], and Chrome tries [::1] first: a server listening on 127.0.0.1 alone is reached through `localhost` only while no other process holds its port on [::1].).
  - If `signal?.aborted`, delegates to `onFailed({ kind: "failed", why: "aborted", output: "" })`.
  - When the answered is missing:
    - Sets the readiness to whether `launch.url` or `launch.readyPath ? `did not become ready at ${new URL(launch.readyPat…`.
    - Sets the until to whether the app's child exit code is `null ? `within ${(launch.url ? SAYS_WHERE_WITHIN : ANSWERS_W…`.
    - Sets the hint to `launch.url ? "serve the page at the configured address and make its readiness endpo…`.
    - Delegates to `onFailed({ kind: "failed", why: `\`${command}\` ${readiness} ${until}: ${hint}`, output…`.
  - Delegates to `explore(answered)` (The explore stage of the package `directory`, checked from `checking`: nothing if it has no page. A trace saved by an earlier failure is replayed first; then the page is explored for the profile's time. A pass is remembered until what the page reads (`pageInputs`), the installed Bombadil and the packages it loads, or the script change.).
  Always afterwards:
    - Calls `signal?.removeEventListener("abort", onAbort)`.
    - Walks through each reader in the readers:
      - Closes the reader.
    - Awaits `app.stop()`.

*Source: [explore.ts:799–854](../../../../packages/vibestack/src/explore.ts#L799-L854)*

### `explore(directory, remember, mode?, checking?, options?)`

The explore stage of the package `directory`, checked from `checking`: nothing if it has no page. A trace saved by an earlier failure is replayed first; then the page is explored for the profile's time. A pass is remembered until what the page reads (`pageInputs`), the installed Bombadil and the packages it loads, or the script change.

*Takes `directory` (text), `remember` (`Remember`), optional `mode` (`TestProfile`), optional `checking` (text), and optional `options` (`{ findBombadil?: (root: string) => string | undefined; owne…`); asynchronously returns `Reported<"explore"` or list of `"skipped">`.*

- Sets the signal to `options?.signal`.
- Returns an empty list if `signal?.aborted`.
- Resolves path from `directory`.
- Calls `resolveExplorePlan(root, checking, options?.owner)`.
- Returns an empty list if the plan is missing.
- Sets `{ page, specFile }` to the plan.
- Sets the platform to ``${process.platform}-${process.arch}``.
- Returns `[[true, "skipped", `explore of ${page}: Bombadil runs on ${PLATFORMS.join(", ")}, not ${p…` if `!PLATFORMS.includes(platform)`.
- Calls `(options?.findBombadil ?? ((dir: string) => findBombadilBin(dir, path.resolve(checking)…`.
- Returns `[[true, "skipped", `explore of ${page}: ${MISSING_BOMBADIL_MESSAGE}`]]` if the bombadil exe is missing.
- When the plan's command is missing and the plan's URL is missing:
  - Sets the why to `plan.isTsLike ? `${page} is a page, and package.json has no start or dev script tha…`.
  - Returns `[[false, "explore", why, "", page]]`.
- Builds a temporary path alongside the destination.
- Sets the command label to the plan's command (falling back to `plan.url!`).
- Sets the specification to the spec file when the spec file exists and `fs.existsSync(path.join(root, specFile))`, otherwise Bombadil's defau….
- Helper **`broke(r, how)`** — Returns `[false, "explore", `${page}: the page ${how} ${r.properties.join(", ")} (${commandLabel})…`.
- Helper **`failed(r)`** — Returns `[false, "explore", `${page}: ${r.why}`, indent(r.output), page]`.
- Helper **`drop()`:**
  - Calls `fs.rmSync(saved, { recursive: true, force: true })`.
  - Walks through each directory in `[path.dirname(saved), path.dirname(path.dirname(saved))]`:
    - If `fs.existsSync(dir)` and `!fs.readdirSync(dir).length`, calls `fs.rmdirSync(dir)`.
- Calls `fs.realpathSync(path.resolve(checking))`.
- Sets the scratch to nothing (`undefined`).
- Helper **`ensureScratch()`** — Returns the scratch (falling back to `= fs.mkdtempSync(path.join(os.tmpdir(), "spec-explore-"))`).
- Calls `profile(mode)`.
- Sets the launch to `plan.command ? { command: plan.command, script: plan.script, url: plan.url, readyPa…`.
- Helper **`handleFresh(fresh, output)`:**
  - When the fresh is a broke and `!signal?.aborted`:
    - Calls `fs.rmSync(saved, { recursive: true, force: true })`.
    - Creates directory `path.dirname(saved)`.
    - If `fs.existsSync(output)`, calls `fs.cpSync(output, saved, { recursive: true })`.
  - Returns whether the fresh's kind is `"held" ? [true, "explore", `${page}: ${fresh.actions} actions in ${seconds…`.
- Helper **`runFresh(existingOrigin)`:**
  - Calls `ensureScratch()`.
  - Builds a temporary path alongside the destination.
  - Builds a temporary path alongside the destination.
  - Sets the target origin to the existing origin (falling back to `(!launch ? plan.url : undefined)`).
  - Sets the fresh to whether the target origin is not `undefined ? await bombadil(root, bombadilExe, targetOrigin, { seco…`.
  - Delegates to `handleFresh(fresh, output)`.
- Helper **`runRemembered(existingOrigin)`:**
  - If the launch is missing or `plan.url`, delegates to `runFresh(existingOrigin)`.
  - Calls `installedPackages(bombadilExe, "@antithesishq/bombadil")`.
  - When `plan.isTsLike`:
    - Calls `pageInputsInfo(root, mode, resolved, { script: plan.script, command: plan.command })`.
    - If the info is missing, delegates to `runFresh(existingOrigin)`.
    - Delegates to `withExploreTools(info.runsTools, () => remember(JSON.stringify([info.fingerprint, explo…`.
  - Awaits `loadTarget(plan.owner.lang)`.
  - Calls `nonTsExploreInputs(root, plan, mode)`.
  - If the fingerprint is missing, delegates to `runFresh(existingOrigin)`.
  - Delegates to `withExploreTools(false, () => remember(JSON.stringify([fingerprint, explorer, commandLa…`.
- Runs with guaranteed cleanup:
  - When `fs.existsSync(saved)`:
    - Calls `ensureScratch()`.
    - Builds a temporary path alongside the destination.
    - Helper **`replayOnOrigin(origin)`:**
      - Awaits `bombadil(root, bombadilExe, origin, { reproduce: saved }, path.join(work, "replay"), tm…` (One `bombadil browser test` of `origin`: a bounded exploration, or the replay of a saved trace.).
      - Returns an empty list if `signal?.aborted`.
      - Returns `[broke(again, `still breaks, in the replay of ${SAVED},`)]` if the again is a broke.
      - Returns `[failed({ ...again, why: `${again.why}; ${SAVED} is kept, to be replayed when it can be` …` if the again is a failed.
      - Calls `drop()`.
      - Sets the replay row to `[true, "explore", `${page}: the replay of ${SAVED} ${again.kind === "held" ? "break…`.
      - Returns `[replayRow, await runRemembered(origin)]`.
    - If the launch is missing and `plan.url`, delegates to `replayOnOrigin(plan.url)`.
    - Delegates to `served<Reported<"explore">[]>( root, launch!, resolved, replayOnOrigin, (f) => [failed(…` (Run the package's app script or configured explore command until it serves, explore it, and stop it.).
  - Returns `[await runRemembered()]`.
  Always afterwards: if the scratch exists, calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [explore.ts:861–960](../../../../packages/vibestack/src/explore.ts#L861-L960)*
