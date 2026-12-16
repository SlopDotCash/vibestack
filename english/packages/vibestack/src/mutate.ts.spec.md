# mutate.ts

*Source: [packages/vibestack/src/mutate.ts](../../../../packages/vibestack/src/mutate.ts) · TypeScript · rev `8aa69f1097ab`*

## Overview

```mermaid
flowchart LR
    findDefBodySpan["findDefBodySpan"]
    scanNext["scanNext"]
    enclosesWholeSpan["enclosesWholeSpan"]
    splitTopLevelSpans["splitTopLevelSpans"]
    trimSpan["trimSpan"]
    extractConjunctSpans["extractConjunctSpans"]
    resolveScratchRelPath["resolveScratchRelPath"]
    relativeWithin["relativeWithin"]
    mutateSpec["mutateSpec"]
    flatAnd["flatAnd"]
    MutantOutcome["MutantOutcome"]
    runWithConcurrency["runWithConcurrency"]
    runMutateCommand["runMutateCommand"]
    findDefBodySpan --> scanNext
    enclosesWholeSpan --> scanNext
    splitTopLevelSpans --> scanNext
    splitTopLevelSpans --> trimSpan
    extractConjunctSpans --> trimSpan
    extractConjunctSpans --> splitTopLevelSpans
    resolveScratchRelPath --> relativeWithin
    mutateSpec --> resolveScratchRelPath
    mutateSpec --> flatAnd
    mutateSpec --> findDefBodySpan
    mutateSpec --> extractConjunctSpans
    mutateSpec --> MutantOutcome
    mutateSpec --> runWithConcurrency
    runMutateCommand --> mutateSpec
```

## Data Shapes & Contracts

### `MutateOptions` *(Data Shape)* · [mutate.ts:19–29](../../../../packages/vibestack/src/mutate.ts#L19-L29)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **cwd** | text | optional |
| **samples** | number | optional |
| **steps** | number | optional |
| **checkInvariants** | yes/no flag | optional |
| **concurrency** | number | optional |

### `MutantOutcome` *(Data Shape)* · [mutate.ts:31–38](../../../../packages/vibestack/src/mutate.ts#L31-L38)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **def** | text | required, read-only |
| **kind** | "guard" or "invariant" | required, read-only |
| **conjunctIndex** | number | required, read-only |
| **expr** | text | required, read-only |
| **status** | "killed" or "survived" | required, read-only |
| **hint** | text | optional, read-only |

### `MutateResult` *(Data Shape)* · [mutate.ts:40–46](../../../../packages/vibestack/src/mutate.ts#L40-L46)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **spec** | text | required, read-only |
| **total** | number | required, read-only |
| **killed** | number | required, read-only |
| **survived** | number | required, read-only |
| **mutants** | list of `MutantOutcome` | required, read-only |

### `ConjunctSpan` *(Data Shape)* · [mutate.ts:79–83](../../../../packages/vibestack/src/mutate.ts#L79-L83)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **start** | number | required |
| **end** | number | required |
| **text** | text | required |

## Behavior

### `extractDafnyBoolFn(dfy, fnName)`

*Takes `dfy` (text) and `fnName` (text); returns optional `{ source: string; paramDecl: string; paramNames: string[]; }`.*

- Splits `dfy` on "\n".
- Sets the header re to `new RegExp(`^(?:function|predicate)\\s+${fnName.replace(/[.*+?^${}()|[\]\\]/g, "\\$…`.
- For let i = 0; i < lines.length; i += 1:
  - Calls `headerRe.exec(lines[i]!.trim())`.
  - When the match exists:
    - Calls `findCodeBraceBlockEnd(lines, i, ".dfy")`.
    - Joins `lines.slice(i, endLine)` with "\n".
    - Trims whitespace from `match[1]!`.
    - Sets the parameter names to `paramDecl ? paramDecl.split(",").map((part) => part.split(":")[0]!.trim()).filter(B…`.
    - Returns `source`, `paramDecl`, and `paramNames`.
- Returns nothing (`undefined`).

*Source: [mutate.ts:48–63](../../../../packages/vibestack/src/mutate.ts#L48-L63)*

### `stripDafnyEnsuresLemmas(dfy)`

*Takes `dfy` (text); returns text.*

- Splits `dfy` on "\n".
- Sets the kept to an empty list.
- For let i = 0; i < lines.length; i += 1:
  - When `/^\s*lemma\s+\w+_ensures\b/.test(lines[i]!)`:
    - Calls `findCodeBraceBlockEnd(lines, i, ".dfy")`.
    - Updates `i` to `Math.max(i, endLine - 1)`.
    - Skips to the next iteration.
  - Appends `lines[i]!` to the kept.
- Joins `kept` with "\n".

*Source: [mutate.ts:65–77](../../../../packages/vibestack/src/mutate.ts#L65-L77)*

### `flatAnd(e)`

*Takes `e` (`Json`); returns list of any value.*

- Sets the cur to `e`.
- While the cur's kind is "let":
  - Updates the cur to the cur's expr.
- If the cur's kind is "app" and the cur's opcode is "and", delegates to `cur.args.flatMap(flatAnd)`.
- Returns `cur ? [cur] : []`.

*Source: [mutate.ts:85–90](../../../../packages/vibestack/src/mutate.ts#L85-L90)*

### `scanNext(src, i)`

Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.

*Takes `src` (text) and `i` (number); returns number.*

```mermaid
flowchart TD
    s1(["scanNext"])
    s2["Set ch"]
    s1 --> s2
    s3{"the ch is / and the next entry in the sourc…?"}
    s2 --> s3
    s4["src.indexOf(\n, i + 2)"]
    s3 -- "Yes" --> s4
    s5{"the ch is ''?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7(["Return i + 1"])
    s5 --> s7
```

- Sets the ch to the entry for `i` in src.
- When the ch is "/" and the next entry in the source is "/":
  - Calls `src.indexOf("\n", i + 2)`.
  - Returns whether the nl is below `0 ? src.length : nl`.
- When the ch is '"':
  - For let j = i + 1; j < src.length; j++:
    - When the entry for `j` in src is "\\":
      - Increments `j`.
      - Skips to the next iteration.
    - Returns `j + 1` if the entry for `j` in src is '"'.
  - Returns the source's length.
- Returns `i + 1`.

*Source: [mutate.ts:93–107](../../../../packages/vibestack/src/mutate.ts#L93-L107)*

### `findDefBodySpan(qnt, defName)`

*Takes `qnt` (text) and `defName` (text); returns optional `{ start: number; end: number; }`.*

```mermaid
flowchart TD
    s1(["findDefBodySpan"])
    s2["Set re"]
    s1 --> s2
    s3["re.exec(qnt)"]
    s2 --> s3
    s4{"m is missing?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6["Set i"]
    s4 --> s6
    s7["Set depth"]
    s6 --> s7
    s8["Set eq position"]
    s7 --> s8
    s9["For i qnt.length"]
    s8 --> s9
    s10{"the eq position is below 0?"}
    s9 --> s10
    s11["Return undefined"]
    s10 -- "Yes" --> s11
    s12["Set body start"]
    s10 --> s12
    s13["Set end"]
    s12 --> s13
    s14["Set cur"]
    s13 --> s14
    s15["depth = 0"]
    s14 --> s15
    s16["For cur qnt.length"]
    s15 --> s16
    s17(["Return { start: bodyStart, end }"])
    s16 --> s17
```

- Sets the re to `new RegExp(`^([ \\t]*)pure\\s+def\\s+${defName}\\b`, "m")`.
- Calls `re.exec(qnt)`.
- Returns nothing (`undefined`) if `m` is missing.
- Sets `i` to `m.index + m[0].length`.
- Sets the depth to 0.
- Sets the eq position to -1.
- While `i` is below the qnt's length:
  - Calls `scanNext(qnt, i)` (Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.).
  - When the next exceeds `i + 1`:
    - Updates `i` to the next.
    - Skips to the next iteration.
  - Sets the ch to the entry for `i` in qnt.
  - When `"([{".includes(ch)`:
    - Increments the depth.
  - Otherwise:
    - When `")]}".includes(ch)`:
      - Updates the depth to `Math.max(0, depth - 1)`.
    - Otherwise:
      - When the depth is 0 and `ch === "="` and `qnt[i + 1] !== "="` and `qnt[i - 1] !== "!"` and `qnt[i - 1] !== "<"` and `qnt[i - 1] !== ">"`:
        - Updates the eq position to `i`.
        - Exits the loop.
  - Increments `i`.
- Returns nothing (`undefined`) if the eq position is below 0.
- Sets the body start to `eqPos + 1`.
- Sets the end to the qnt's length.
- Sets the cur to the body start.
- Updates the depth to 0.
- While the cur is below the qnt's length:
  - Calls `scanNext(qnt, cur)` (Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.).
  - When the next exceeds `cur + 1`:
    - Updates the cur to the next.
    - Skips to the next iteration.
  - Sets the ch to the entry for the cur in qnt.
  - When `"([{".includes(ch)`:
    - Increments the depth.
  - Otherwise:
    - When `")]}".includes(ch)`:
      - When the depth is 0:
        - Updates the end to the cur.
        - Exits the loop.
      - Decrements the depth.
    - Otherwise:
      - When the depth is 0 and the ch is "\n":
        - Calls `qnt.slice(cur + 1)`.
        - When `/^[ \t]*(?:pure\s+(?:def|val)|type\s|import\s|const\s|\})/.test(rest)`:
          - Updates the end to the cur.
          - Exits the loop.
  - Increments the cur.
- Returns `{ start: bodyStart, end }`.

*Source: [mutate.ts:109–151](../../../../packages/vibestack/src/mutate.ts#L109-L151)*

### `trimSpan(src, start, end)`

*Takes `src` (text), `start` (number), and `end` (number); returns `ConjunctSpan`.*

- Sets `s` to the start.
- Sets `e` to the end.
- While `s` is below `e` and `/\s/.test(src[s])`:
  - Increments `s`.
- While `e` exceeds `s` and `/\s/.test(src[e - 1])`:
  - Decrements `e`.
- Returns `{ start: s, end: e, text: src.slice(s, e) }`.

*Source: [mutate.ts:153–160](../../../../packages/vibestack/src/mutate.ts#L153-L160)*

### `enclosesWholeSpan(qnt, start, end)`

*Takes `qnt` (text), `start` (number), and `end` (number); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["enclosesWholeSpan"])
    s2["Set depth"]
    s1 --> s2
    s3["For let i = start; i end - 1; i++"]
    s2 --> s3
    s4(["Return true"])
    s3 --> s4
```

- Sets the depth to 0.
- For let i = start; i < end - 1; i++:
  - Calls `scanNext(qnt, i)` (Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.).
  - When the next exceeds `i + 1`:
    - Updates `i` to `next - 1`.
    - Skips to the next iteration.
  - When `"([{".includes(qnt[i])`:
    - Increments the depth.
  - Otherwise:
    - If `")]}".includes(qnt[i])`, decrements the depth.
  - Returns false if the depth is 0.
- Returns true.

*Source: [mutate.ts:162–172](../../../../packages/vibestack/src/mutate.ts#L162-L172)*

### `splitTopLevelSpans(qnt, start, end, matchSeparator)`

*Takes `qnt` (text), `start` (number), `end` (number), and `matchSeparator` (function returning number); returns list of `ConjunctSpan`.*

```mermaid
flowchart TD
    s1(["splitTopLevelSpans"])
    s2["Set parts"]
    s1 --> s2
    s3["Set part start"]
    s2 --> s3
    s4["Set depth"]
    s3 --> s4
    s5["For let i = start; i end; i++"]
    s4 --> s5
    s6["trimSpan(qnt, partStart, end)"]
    s5 --> s6
    s7{"last.text?"}
    s6 --> s7
    s8["Appends last to parts"]
    s7 -- "Yes" --> s8
    s9(["Return parts"])
    s7 --> s9
```

- Sets the parts to an empty list.
- Sets the part start to the start.
- Sets the depth to 0.
- For let i = start; i < end; i++:
  - Calls `scanNext(qnt, i)` (Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.).
  - When the next exceeds `i + 1`:
    - Updates `i` to `next - 1`.
    - Skips to the next iteration.
  - Sets the ch to the entry for `i` in qnt.
  - When `"([{".includes(ch)`:
    - Increments the depth.
  - Otherwise:
    - When `")]}".includes(ch)`:
      - Decrements the depth.
    - Otherwise:
      - When the depth is 0:
        - Calls `matchSeparator(i)`.
        - When the sep length exceeds 0:
          - Calls `trimSpan(qnt, partStart, i)`.
          - If `piece.text`, appends the piece to the parts.
          - Updates the part start to `i + sepLen`.
          - Updates `i += sepLen - 1`.
- Calls `trimSpan(qnt, partStart, end)`.
- If `last.text`, appends the last to the parts.
- Returns the parts.

*Source: [mutate.ts:174–202](../../../../packages/vibestack/src/mutate.ts#L174-L202)*

### `extractConjunctSpans(qnt, span)`

Extract top-level `and` conjunct spans from a Quint definition body (`a and b` or `and { a, b }`).

*Takes `qnt` (text) and `span` (`{ start: number; end: number }`); returns list of `ConjunctSpan`.*

```mermaid
flowchart TD
    s1(["extractConjunctSpans"])
    s2["trimSpan(qnt, span.start, span.end)"]
    s1 --> s2
    s3{"the entry for the start in qnt is { and the…?"}
    s2 --> s3
    s4["{ start, end } = trimSpan(qnt, start + 1, e…"]
    s3 -- "Yes" --> s4
    s5["For start end && /^val\s+\w+\s*=/.test(qnt.sl…"]
    s3 --> s5
    s6["For qnt[start] === ( && qnt[end - 1] === ) &&…"]
    s5 --> s6
    s7["/^and\s*\{/.exec(qnt.slice(start, end))"]
    s6 --> s7
    s8{"the and block exists and the previous entry…?"}
    s7 --> s8
    s9["splitTopLevelSpans(qnt, start + andBlock[0]…"]
    s8 -- "Yes" --> s9
    s10["splitTopLevelSpans(qnt, start, end, (i) = ( q…"]
    s8 --> s10
```

- Calls `trimSpan(qnt, span.start, span.end)`.
- If the entry for the start in qnt is "{" and the previous entry in the qnt is "}" and `enclosesWholeSpan(qnt, start, end)`, updates `{ start, end } = trimSpan(qnt, start + 1, end - 1)`.
- While the start is below the end and `/^val\s+\w+\s*=/.test(qnt.slice(start, end))`:
  - Calls `qnt.indexOf("\n", start)`.
  - If the nl is below 0 or the nl is at least the end, exits the loop.
  - Updates `{ start, end } = trimSpan(qnt, nl + 1, end)`.
- While the entry for the start in qnt is "(" and the previous entry in the qnt is ")" and `enclosesWhole…`:
  - Updates `{ start, end } = trimSpan(qnt, start + 1, end - 1)`.
- Calls `/^and\s*\{/.exec(qnt.slice(start, end))`.
- If the and block exists and the previous entry in the qnt is "}", delegates to `splitTopLevelSpans(qnt, start + andBlock[0].length, end - 1, (i) => (qnt[i] === "," ? 1…`.
- Delegates to `splitTopLevelSpans(qnt, start, end, (i) => ( qnt.startsWith("and", i) && (i === start |…`.

*Source: [mutate.ts:205–233](../../../../packages/vibestack/src/mutate.ts#L205-L233)*

### `runWithConcurrency(items, limit, worker)`

*Takes `items` (list of `T`), `limit` (number), and `worker` (function returning async `R`); asynchronously returns list of `R`.*

- Sets the results to `new Array(items.length)`.
- Sets the cursor to 0.
- Helper **`run()`:**
  - While the cursor is below the items' length:
    - Sets the index to `cursor++`.
    - Updates `results[idx] = await worker(items[idx])`.
- Takes the larger of `1` and `Math.min(limit, items.length)`.
- Awaits `allDone(Array.from({ length: n }, () => run()))`.
- Returns the results.

*Source: [mutate.ts:235–247](../../../../packages/vibestack/src/mutate.ts#L235-L247)*

### `relativeWithin(parentDir, childFile)`

*Takes `parentDir` (text) and `childFile` (text); returns optional text.*

Computes relative path from `parentDir` to `childFile`, returns nothing (`undefined`) if the direction is missing or the direction starts with ".." or the direction is absolute, and joins `rel.split(path.sep)` with "/".

*Source: [mutate.ts:249–253](../../../../packages/vibestack/src/mutate.ts#L249-L253)*

### `resolveScratchRelPath(resolvedSpec, cwd, specText)`

*Takes `resolvedSpec` (text), `cwd` (text), and `specText` (text); returns text.*

- Sets the configured spec directory to "spec".
- Tries to updates the configured spec directory to `loadConfig(cwd).spec.dir`; if that fails, handles it with ``.
- Calls `relativeWithin(path.resolve(cwd, configuredSpecDir), resolvedSpec)`.
- Returns the from working directory spec if the from working directory spec exists.
- For let cur = path.dirname(resolv…; ; cur = path.dirname(cur):
  - When `path.basename(cur)` is "spec":
    - Calls `relativeWithin(cur, resolvedSpec)`.
    - Returns the direction if the direction exists.
  - When `fs.existsSync(path.join(cur, "vibestack.json"))`:
    - Sets the ancestor spec directory to "spec".
    - Tries to updates the ancestor spec directory to `loadConfig(cur).spec.dir`; if that fails, handles it with ``.
    - Calls `relativeWithin(path.resolve(cur, ancestorSpecDir), resolvedSpec)`.
    - Returns the direction if the direction exists.
  - Gets the parent directory of `cur`.
  - If the parent is the cur, exits the loop.
- Sets the maximum parent depth to 0.
- Walks through each `m` in `specText.matchAll(/\bimport\s+[\w.*]+(?:\s+as\s+\w+)?\s+fro…`:
  - Sets the target to `m[1]`.
  - When `!(isStd(target) || target.startsWith("std/"))`:
    - Sets the depth to 0.
    - Walks through each seg in `target.split("/")`:
      - When the seg is "..":
        - Increments the depth.
      - Otherwise:
        - If the seg is not ".", exits the loop.
    - If the depth exceeds the maximum parent depth, updates the maximum parent depth to the depth.
- Returns ``${"sub/".repeat(maxParentDepth)}${path.basename(resolvedSpec)}``.

*Source: [mutate.ts:255–292](../../../../packages/vibestack/src/mutate.ts#L255-L292)*

### `mutateSpec(specPath, opts?)`

*Takes `specPath` (text) and optional `opts` (`MutateOptions`); asynchronously returns `MutateResult`.*

```mermaid
flowchart TD
    s1(["mutateSpec"])
    s2["Set working directory"]
    s1 --> s2
    s3["Set samples"]
    s2 --> s3
    s4["Set steps"]
    s3 --> s4
    s5["Set check invariants"]
    s4 --> s5
    s6["Set concurrency"]
    s5 --> s6
    s7["Resolves path from cwd / specPath"]
    s6 --> s7
    s8{"!fs.existsSync(resolved) or !fs.statSync(re…?"}
    s7 --> s8
    s9["Fail: an error (spec not found: ${specPath})"]
    s8 -- "Yes" --> s9
    s10["Reads file resolved"]
    s8 --> s10
    s11["fs.mkdtempSync(path.join(os.tmpdir(), vibesta…"]
    s10 --> s11
    s12["Guaranteed cleanup block"]
    s11 --> s12
```

- Sets the working directory to the opts' working directory (falling back to `process.cwd()`).
- Sets the samples to the opts' samples (falling back to 2000).
- Sets the steps to the opts' steps (falling back to 20).
- Sets the check invariants to the opts' check invariants (falling back to true).
- Sets the concurrency to the opts' concurrency (falling back to `Math.min(4, os.availableParallelism())`).
- Resolves path from `cwd` / `specPath`.
- Throws an error (`spec not found: ${specPath}`) if `!fs.existsSync(resolved)` or `!fs.statSync(resolved).isFile()`.
- Reads file `resolved`.
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-mutate-"))`.
- Runs with guaranteed cleanup:
  - Builds a temporary path alongside the destination.
  - Creates directory `specDir`.
  - Calls `resolveScratchRelPath(resolved, cwd, specText)`.
  - Sets the direction file to ``spec/${relInsideSpec}``.
  - Builds a temporary path alongside the destination.
  - Creates directory `path.dirname(destFile)`.
  - Writes file `destFile`.
  - Calls `copyLocalImports(specText, path.dirname(resolved), path.dirname(destFile), new Set([res…`.
  - Awaits `compileScratchSpecs(scratch)`.
  - Finds the entry in the specs whose file matches the direction file.
  - Looks up the spec's name in the models.
  - Sets the targets to an empty list.
  - Helper **`collectTarget(defName, kind)`:**
    - Finds the entry in the model's ir funs whose name matches the def name.
    - Returns if the ir def is missing.
    - Calls `flatAnd(irDef.expr.expr)`.
    - Returns if the ir conjuncts' length is below 2.
    - Calls `findDefBodySpan(spec.qnt, defName)`.
    - Returns if the body span is missing.
    - Calls `extractConjunctSpans(spec.qnt, bodySpan)` (Extract top-level `and` conjunct spans from a Quint definition body (`a and b` or `and { a, b }`).).
    - Returns if the spans' length is below 2.
    - Appends `{ def: defName, kind, spans }` to the targets.
  - Sets the guard names to `[...new Set(model.transitions.flatMap((t) => (t.guard ? [t.guard] : [])))]`.
  - Walks through each `g` in the guard names:
    - Calls `collectTarget(g, "guard")`.
  - When the check invariants exists:
    - Walks through each `a` in the model's always:
      - Calls `collectTarget(a, "invariant")`.
    - Walks through each `s` in the model's steps:
      - Calls `collectTarget(s.name, "invariant")`.
  - Calls `targets.flatMap((t) => t.spans.map((span, conjunctIndex) => ({ def: t.def, kind: t.kind…`.
  - Calls `harnessFiles(spec, specs, model)`.
  - Reads file `LIB_FILE`.
  - Awaits `runWithConcurrency(jobs, concurrency, async (job): Promise<MutantOutcome> => { const mu…`.
  - Sets the killed to `outcomes.filter((m) => m.status === "killed").length`.
  - Sets the survived to the outcomes' length minus the killed.
  - Returns an object containing `spec`, `total`, `killed`, and `mutants`.
  Always afterwards: calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [mutate.ts:294–459](../../../../packages/vibestack/src/mutate.ts#L294-L459)*

### `runMutateCommand(args, cwd?)`

*Takes `args` (list of text) and optional `cwd`; asynchronously returns number.*

```mermaid
flowchart TD
    s1(["runMutateCommand"])
    s2["args.includes(--json)"]
    s1 --> s2
    s3["args.includes(--no-invariants)"]
    s2 --> s3
    s4["Set samples"]
    s3 --> s4
    s5["Set steps"]
    s4 --> s5
    s6["Set concurrency"]
    s5 --> s6
    s7["Set positional"]
    s6 --> s7
    s8["For let i = 0; i args.length; i++"]
    s7 --> s8
    s9{"the positional's length is not 1?"}
    s8 --> s9
    s10["Fail: an error"]
    s9 -- "Yes" --> s10
    s11["mutateSpec(positional[0], { cwd, samples, ste…"]
    s9 --> s11
    s12{"the JSON exists?"}
    s11 --> s12
    s13["console.log(JSON.stringify(res, null, 2))"]
    s12 -- "Yes" --> s13
    s14(["Return res.survived === 0 ? 0 : 1"])
    s12 --> s14
```

- Calls `args.includes("--json")`.
- Calls `args.includes("--no-invariants")`.
- Sets the samples to nothing (`undefined`).
- Sets the steps to nothing (`undefined`).
- Sets the concurrency to nothing (`undefined`).
- Sets the positional to an empty list.
- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for `i` in args.
  - When `!(arg === "--json" || arg === "--no-invariants")`:
    - When the argument is "--samples" and `i + 1` is below the arguments' length:
      - Updates the samples to `Number(args[++i])`.
      - Skips to the next iteration.
    - When the argument starts with "--samples=":
      - Updates the samples to `Number(arg.slice("--samples=".length))`.
      - Skips to the next iteration.
    - When the argument is "--steps" and `i + 1` is below the arguments' length:
      - Updates the steps to `Number(args[++i])`.
      - Skips to the next iteration.
    - When the argument starts with "--steps=":
      - Updates the steps to `Number(arg.slice("--steps=".length))`.
      - Skips to the next iteration.
    - When the argument is "--concurrency" and `i + 1` is below the arguments' length:
      - Updates the concurrency to `Number(args[++i])`.
      - Skips to the next iteration.
    - When the argument starts with "--concurrency=":
      - Updates the concurrency to `Number(arg.slice("--concurrency=".length))`.
      - Skips to the next iteration.
    - Throws an error (`unknown option for mutate: ${arg}`) if the argument starts with "-".
    - Appends the argument to the positional.
- Throws an error if the positional's length is not 1.
- Awaits `mutateSpec(positional[0], { cwd, samples, steps, concurrency, checkInvariants: !noInvar…`.
- When the JSON exists:
  - Calls `console.log(JSON.stringify(res, null, 2))`.
- Otherwise:
  - Calls `console.log(`${res.survived === 0 ? "✓" : "!"} mutate ${res.spec}: ${res.killed}/${res.…`.
  - Walks through each `m` in the response's mutants:
    - If its status is "survived", calls `console.log(` survived: ${m.def}[${m.conjunctIndex}] \`${m.expr}\` — ${m.hint ?? ""}`)`.
- Returns whether the response's survived is `0 ? 0 : 1`.

*Source: [mutate.ts:461–495](../../../../packages/vibestack/src/mutate.ts#L461-L495)*
