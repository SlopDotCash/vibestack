# mutate.ts

*Source: [packages/vibestack/src/mutate.ts](../../../../packages/vibestack/src/mutate.ts) · TypeScript · rev `8aa69f1097ab`*

## Types & Contracts

- **`MutateOptions`** *(interface)* — `cwd?: string`, `samples?: number`, `steps?: number`, `checkInvariants?: boolean`, `concurrency?: number` · [mutate.ts:19–29](../../../../packages/vibestack/src/mutate.ts#L19-L29)
- **`MutantOutcome`** *(interface)* — readonly `def: string`, readonly `kind: "guard" | "invariant"`, readonly `conjunctIndex: number`, readonly `expr: string`, readonly `status: "killed" | "survived"`, readonly `hint?: string` · [mutate.ts:31–38](../../../../packages/vibestack/src/mutate.ts#L31-L38)
- **`MutateResult`** *(interface)* — readonly `spec: string`, readonly `total: number`, readonly `killed: number`, readonly `survived: number`, readonly `mutants: readonly MutantOutcome[]` · [mutate.ts:40–46](../../../../packages/vibestack/src/mutate.ts#L40-L46)
- **`ConjunctSpan`** *(interface)* — `start: number`, `end: number`, `text: string` · [mutate.ts:79–83](../../../../packages/vibestack/src/mutate.ts#L79-L83)

## Behavior

### `extractDafnyBoolFn(dfy, fnName)`

*Takes `dfy` (`string`) and `fnName` (`string`); returns `{ source: string; paramDecl: string; paramNames: string[]; } | undefined`.*

- Calls `dfy.split("\n")`.
- Sets the header re to `new RegExp(`^(?:function|predicate)\\s+${fnName.replace(/[.*+?^${}()|[\]\\]/g, "\\$…`.
- For let i = 0; i < lines.length; i += 1:
  - Calls `headerRe.exec(lines[i]!.trim())`.
  - When the match exists:
    - Calls `findCodeBraceBlockEnd(lines, i, ".dfy")`.
    - Calls `lines.slice(i, endLine).join("\n")`.
    - Calls `match[1]!.trim()`.
    - Sets the parameter names to `paramDecl ? paramDecl.split(",").map((part) => part.split(":")[0]!.trim()).filter(B…`.
    - Returns `source`, `paramDecl`, and `paramNames`.
- Returns nothing (`undefined`).

*Source: [mutate.ts:48–63](../../../../packages/vibestack/src/mutate.ts#L48-L63)*

### `stripDafnyEnsuresLemmas(dfy)`

*Takes `dfy` (`string`); returns `string`.*

- Calls `dfy.split("\n")`.
- Sets the kept to an empty list.
- For let i = 0; i < lines.length; i += 1:
  - When `/^\s*lemma\s+\w+_ensures\b/.test(lines[i]!)`:
    - Calls `findCodeBraceBlockEnd(lines, i, ".dfy")`.
    - Updates the i to `Math.max(i, endLine - 1)`.
    - Skips to the next iteration.
  - Appends `lines[i]!` to the kept.
- Delegates to `kept.join("\n")`.

*Source: [mutate.ts:65–77](../../../../packages/vibestack/src/mutate.ts#L65-L77)*

### `flatAnd(e)`

*Takes `e` (`Json`); returns `any[]`.*

- Sets the cur to the e.
- While the cur's kind is "let":
  - Updates the cur to the cur's expr.
- If the cur's kind is "app" and the cur's opcode is "and", delegates to `cur.args.flatMap(flatAnd)`.
- Returns `cur ? [cur] : []`.

*Source: [mutate.ts:85–90](../../../../packages/vibestack/src/mutate.ts#L85-L90)*

### `scanNext(src, i)`

Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.

*Takes `src` (`string`) and `i` (`number`); returns `number`.*

- Sets the ch to the entry for the i in src.
- When the ch is "/" and the next entry in the source is "/":
  - Calls `src.indexOf("\n", i + 2)`.
  - Returns whether the nl is below `0 ? src.length : nl`.
- When the ch is '"':
  - For let j = i + 1; j < src.length; j++:
    - When the entry for the j in src is "\\":
      - Increments the j.
      - Skips to the next iteration.
    - Returns `j + 1` if the entry for the j in src is '"'.
  - Returns the source's length.
- Returns `i + 1`.

*Source: [mutate.ts:93–107](../../../../packages/vibestack/src/mutate.ts#L93-L107)*

### `findDefBodySpan(qnt, defName)`

*Takes `qnt` (`string`) and `defName` (`string`); returns `{ start: number; end: number; } | undefined`.*

- Sets the re to `new RegExp(`^([ \\t]*)pure\\s+def\\s+${defName}\\b`, "m")`.
- Calls `re.exec(qnt)`.
- Returns nothing (`undefined`) if the m is missing.
- Sets the i to `m.index + m[0].length`.
- Sets the depth to 0.
- Sets the eq position to -1.
- While the i is below the qnt's length:
  - Calls `scanNext(qnt, i)` (Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.).
  - When the next exceeds `i + 1`:
    - Updates the i to the next.
    - Skips to the next iteration.
  - Sets the ch to the entry for the i in qnt.
  - When `"([{".includes(ch)`:
    - Increments the depth.
  - Otherwise:
    - When `")]}".includes(ch)`:
      - Updates the depth to `Math.max(0, depth - 1)`.
    - Otherwise:
      - When the depth is 0 and `ch === "="` and `qnt[i + 1] !== "="` and `qnt[i - 1] !== "!"` and `qnt[i - 1] !== "<"` and `qnt[i - 1] !== ">"`:
        - Updates the eq position to the i.
        - Exits the loop.
  - Increments the i.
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

*Takes `src` (`string`), `start` (`number`), and `end` (`number`); returns `ConjunctSpan`.*

- Sets the s to the start.
- Sets the e to the end.
- While the s is below the e and `/\s/.test(src[s])`:
  - Increments the s.
- While the e exceeds the s and `/\s/.test(src[e - 1])`:
  - Decrements the e.
- Returns `{ start: s, end: e, text: src.slice(s, e) }`.

*Source: [mutate.ts:153–160](../../../../packages/vibestack/src/mutate.ts#L153-L160)*

### `enclosesWholeSpan(qnt, start, end)`

*Takes `qnt` (`string`), `start` (`number`), and `end` (`number`); returns `boolean`.*

- Sets the depth to 0.
- For let i = start; i < end - 1; i++:
  - Calls `scanNext(qnt, i)` (Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.).
  - When the next exceeds `i + 1`:
    - Updates the i to `next - 1`.
    - Skips to the next iteration.
  - When `"([{".includes(qnt[i])`:
    - Increments the depth.
  - Otherwise:
    - If `")]}".includes(qnt[i])`, decrements the depth.
  - Returns false if the depth is 0.
- Returns true.

*Source: [mutate.ts:162–172](../../../../packages/vibestack/src/mutate.ts#L162-L172)*

### `splitTopLevelSpans(qnt, start, end, matchSeparator)`

*Takes `qnt` (`string`), `start` (`number`), `end` (`number`), and `matchSeparator` (`(i: number) => number`); returns `ConjunctSpan[]`.*

- Sets the parts to an empty list.
- Sets the part start to the start.
- Sets the depth to 0.
- For let i = start; i < end; i++:
  - Calls `scanNext(qnt, i)` (Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.).
  - When the next exceeds `i + 1`:
    - Updates the i to `next - 1`.
    - Skips to the next iteration.
  - Sets the ch to the entry for the i in qnt.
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

*Takes `qnt` (`string`) and `span` (`{ start: number; end: number }`); returns `ConjunctSpan[]`.*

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

*Takes `items` (`readonly T[]`), `limit` (`number`), and `worker` (`(item: T) => Promise<R>`); asynchronously returns `Promise<R[]>`.*

- Sets the results to `new Array(items.length)`.
- Sets the cursor to 0.
- Sets the run to `async () => { while (cursor < items.length) { const idx = cursor++; results[idx] = …`.
- Calls `Math.max(1, Math.min(limit, items.length))`.
- Awaits `allDone(Array.from({ length: n }, () => run()))`.
- Returns the results.

*Source: [mutate.ts:235–247](../../../../packages/vibestack/src/mutate.ts#L235-L247)*

### `relativeWithin(parentDir, childFile)`

*Takes `parentDir` (`string`) and `childFile` (`string`); returns `string | undefined`.*

Calls `path.relative(parentDir, childFile)`, returns nothing (`undefined`) if the direction is missing or the direction starts with ".." or `path.isAbsolute(rel)`, and delegates to `rel.split(path.sep).join("/")`.

*Source: [mutate.ts:249–253](../../../../packages/vibestack/src/mutate.ts#L249-L253)*

### `resolveScratchRelPath(resolvedSpec, cwd, specText)`

*Takes `resolvedSpec` (`string`), `cwd` (`string`), and `specText` (`string`); returns `string`.*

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
  - Calls `path.dirname(cur)`.
  - If the parent is the cur, exits the loop.
- Sets the maximum parent depth to 0.
- Walks through each m in `specText.matchAll(/\bimport\s+[\w.*]+(?:\s+as\s+\w+)?\s+fro…`:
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

*Takes `specPath` (`string`) and optional `opts` (`MutateOptions`); asynchronously returns `Promise<MutateResult>`.*

- Sets the working directory to `opts.cwd ?? process.cwd()`.
- Sets the samples to `opts.samples ?? 2000`.
- Sets the steps to `opts.steps ?? 20`.
- Sets the check invariants to `opts.checkInvariants ?? true`.
- Sets the concurrency to `opts.concurrency ?? Math.min(4, os.availableParallelism())`.
- Calls `path.resolve(cwd, specPath)`.
- Throws an error (`spec not found: ${specPath}`) if `!fs.existsSync(resolved)` or `!fs.statSync(resolved).isFile()`.
- Calls `fs.readFileSync(resolved, "utf8")`.
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-mutate-"))`.
- Runs with guaranteed cleanup:
  - Calls `path.join(scratch, "spec")`.
  - Calls `fs.mkdirSync(specDir, { recursive: true })`.
  - Calls `resolveScratchRelPath(resolved, cwd, specText)`.
  - Sets the direction file to ``spec/${relInsideSpec}``.
  - Calls `path.join(scratch, relFile)`.
  - Calls `fs.mkdirSync(path.dirname(destFile), { recursive: true })`.
  - Calls `fs.writeFileSync(destFile, specText)`.
  - Calls `copyLocalImports(specText, path.dirname(resolved), path.dirname(destFile), new Set([res…`.
  - Awaits `compileScratchSpecs(scratch)`.
  - Finds the entry in the specs whose file matches the direction file.
  - Looks up the spec's name in the models.
  - Sets the targets to an empty list.
  - Sets the collect target to `(defName: string, kind: "guard" | "invariant") => { const irDef = model.ir.funs.fin…`.
  - Sets the guard names to `[...new Set(model.transitions.flatMap((t) => (t.guard ? [t.guard] : [])))]`.
  - Walks through each g in the guard names:
    - Calls `collectTarget(g, "guard")`.
  - When the check invariants exists:
    - Walks through each a in the model's always:
      - Calls `collectTarget(a, "invariant")`.
    - Walks through each s in the model's steps:
      - Calls `collectTarget(s.name, "invariant")`.
  - Reads `interface MutantJob { def: string; kind: "guard" | "invariant"; conjunctIndex: number; …`.
  - Calls `targets.flatMap((t) => t.spans.map((span, conjunctIndex) => ({ def: t.def, kind: t.kind…`.
  - Calls `harnessFiles(spec, specs, model)`.
  - Calls `fs.readFileSync(LIB_FILE, "utf8")`.
  - Awaits `runWithConcurrency(jobs, concurrency, async (job): Promise<MutantOutcome> => { const mu…`.
  - Sets the killed to `outcomes.filter((m) => m.status === "killed").length`.
  - Sets the survived to the outcomes' length minus the killed.
  - Returns `{ spec: specPath, total: outcomes.length, killed, survived, mutants: outcomes }`.
  Always afterwards: calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [mutate.ts:294–459](../../../../packages/vibestack/src/mutate.ts#L294-L459)*

### `runMutateCommand(args, cwd?)`

*Takes `args` (`string[]`) and optional `cwd`; asynchronously returns `Promise<number>`.*

- Calls `args.includes("--json")`.
- Calls `args.includes("--no-invariants")`.
- Sets the samples to nothing (`undefined`).
- Sets the steps to nothing (`undefined`).
- Sets the concurrency to nothing (`undefined`).
- Sets the positional to an empty list.
- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for the i in args.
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
  - Walks through each m in the response's mutants:
    - If its status is "survived", calls `console.log(` survived: ${m.def}[${m.conjunctIndex}] \`${m.expr}\` — ${m.hint ?? ""}`)`.
- Returns whether the response's survived is `0 ? 0 : 1`.

*Source: [mutate.ts:461–495](../../../../packages/vibestack/src/mutate.ts#L461-L495)*
