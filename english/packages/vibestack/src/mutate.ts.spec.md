# mutate.ts

*Source: [packages/vibestack/src/mutate.ts](../../../../packages/vibestack/src/mutate.ts) · TypeScript · rev `8aa69f1097ab`*

## Types & Contracts

- **`MutateOptions`** *(interface)* — `cwd?: string`, `samples?: number`, `steps?: number`, `checkInvariants?: boolean`, `concurrency?: number` · [mutate.ts:19–29](../../../../packages/vibestack/src/mutate.ts#L19-L29)
- **`MutantOutcome`** *(interface)* — readonly `def: string`, readonly `kind: "guard" | "invariant"`, readonly `conjunctIndex: number`, readonly `expr: string`, readonly `status: "killed" | "survived"`, readonly `hint?: string` · [mutate.ts:31–38](../../../../packages/vibestack/src/mutate.ts#L31-L38)
- **`MutateResult`** *(interface)* — readonly `spec: string`, readonly `total: number`, readonly `killed: number`, readonly `survived: number`, readonly `mutants: readonly MutantOutcome[]` · [mutate.ts:40–46](../../../../packages/vibestack/src/mutate.ts#L40-L46)
- **`ConjunctSpan`** *(interface)* — `start: number`, `end: number`, `text: string` · [mutate.ts:79–83](../../../../packages/vibestack/src/mutate.ts#L79-L83)

## Behavior

### `extractDafnyBoolFn(dfy, fnName)`

*Takes `dfy: string`, `fnName: string`; returns `{ source: string; paramDecl: string; paramNames: string[]; } | undefined`.*

- Calls `dfy.split("\n")` (as `lines`).
- Computes `headerRe` as `new RegExp(`^(?:function|predicate)\\s+${fnName.replace(/[.*+?^${}()|[\]\\]/g, "\\$…`.
- **For let i = 0; i < lines.length; i += 1:**
  - Calls `headerRe.exec(lines[i]!.trim())` (as `match`).
  - If `match` is missing or false, reads `continue;`.
  - Calls `findCodeBraceBlockEnd(lines, i, ".dfy")` (as `endLine`).
  - Calls `lines.slice(i, endLine).join("\n")` (as `source`).
  - Calls `match[1]!.trim()` (as `paramDecl`).
  - Computes `paramNames` as `paramDecl ? paramDecl.split(",").map((part) => part.split(":")[0]!.trim()).filter(B…`.
  - Returns `{ source, paramDecl, paramNames }`.
- Returns `undefined`.

*Source: [mutate.ts:48–63](../../../../packages/vibestack/src/mutate.ts#L48-L63)*

### `stripDafnyEnsuresLemmas(dfy)`

*Takes `dfy: string`; returns `string`.*

- Calls `dfy.split("\n")` (as `lines`).
- Computes `kept` as `[]`.
- **For let i = 0; i < lines.length; i += 1:**
  - **If** `/^\s*lemma\s+\w+_ensures\b/.test(lines[i]!)`:
    - Calls `findCodeBraceBlockEnd(lines, i, ".dfy")` (as `endLine`).
    - Updates `i = Math.max(i, endLine - 1)`.
    - Reads `continue;`.
  - Calls `kept.push(lines[i]!)`.
- Returns the result of `kept.join("\n")`.

*Source: [mutate.ts:65–77](../../../../packages/vibestack/src/mutate.ts#L65-L77)*

### `flatAnd(e)`

*Takes `e: Json`; returns `any[]`.*

- Computes `cur` as `e`.
- **For cur?.kind === "let":**
  - Updates `cur = cur.expr`.
- If `cur?.kind` is "app" and `cur.opcode` is "and", returns the result of `cur.args.flatMap(flatAnd)`.
- Returns `cur ? [cur] : []`.

*Source: [mutate.ts:85–90](../../../../packages/vibestack/src/mutate.ts#L85-L90)*

### `scanNext(src, i)`

Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.

*Takes `src: string`, `i: number`; returns `number`.*

- Computes `ch` as `src[i]`.
- **If** `ch` is "/" and `src[i + 1]` is "/":
  - Calls `src.indexOf("\n", i + 2)` (as `nl`).
  - Returns `nl < 0 ? src.length : nl`.
- **If** `ch` is '"':
  - **For let j = i + 1; j < src.length; j++:**
    - **If** `src[j]` is "\\":
      - Increments `j`.
      - Reads `continue;`.
    - Returns `j + 1` if `src[j]` is '"'.
  - Returns `src.length`.
- Returns `i + 1`.

*Source: [mutate.ts:93–107](../../../../packages/vibestack/src/mutate.ts#L93-L107)*

### `findDefBodySpan(qnt, defName)`

*Takes `qnt: string`, `defName: string`; returns `{ start: number; end: number; } | undefined`.*

- Computes `re` as `new RegExp(`^([ \\t]*)pure\\s+def\\s+${defName}\\b`, "m")`.
- Calls `re.exec(qnt)` (as `m`).
- Returns `undefined` if `m` is missing or false.
- Computes `i` as `m.index + m[0].length`.
- Computes `depth` as `0`.
- Computes `eqPos` as `-1`.
- **For i < qnt.length:**
  - Calls `scanNext(qnt, i)` — Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`. (as `next`).
  - **If** `next` exceeds `i + 1`:
    - Updates `i = next`.
    - Reads `continue;`.
  - Computes `ch` as `qnt[i]`.
  - **If** `"([{".includes(ch)`:
    - Increments `depth`.
  - **Otherwise:**
    - **If** `")]}".includes(ch)`:
      - Updates `depth = Math.max(0, depth - 1)`.
    - **Otherwise:**
      - **If** `depth` is `0` and `ch === "="` and `qnt[i + 1] !== "="` and `qnt[i - 1] !== "!"` and `qnt[i - 1] !== "<"` and `qnt[i - 1] !== ">"`:
        - Updates `eqPos = i`.
        - Reads `break;`.
  - Increments `i`.
- Returns `undefined` if `eqPos` is below `0`.
- Computes `bodyStart` as `eqPos + 1`.
- Computes `end` as `qnt.length`.
- Computes `cur` as `bodyStart`.
- Updates `depth = 0`.
- **For cur < qnt.length:**
  - Calls `scanNext(qnt, cur)` — Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`. (as `next`).
  - **If** `next` exceeds `cur + 1`:
    - Updates `cur = next`.
    - Reads `continue;`.
  - Computes `ch` as `qnt[cur]`.
  - **If** `"([{".includes(ch)`:
    - Increments `depth`.
  - **Otherwise:**
    - **If** `")]}".includes(ch)`:
      - **If** `depth` is `0`:
        - Updates `end = cur`.
        - Reads `break;`.
      - Decrements `depth`.
    - **Otherwise:**
      - **If** `depth` is `0` and `ch` is "\n":
        - Calls `qnt.slice(cur + 1)` (as `rest`).
        - **If** `/^[ \t]*(?:pure\s+(?:def|val)|type\s|import\s|const\s|\})/.test(rest)`:
          - Updates `end = cur`.
          - Reads `break;`.
  - Increments `cur`.
- Returns `{ start: bodyStart, end }`.

*Source: [mutate.ts:109–151](../../../../packages/vibestack/src/mutate.ts#L109-L151)*

### `trimSpan(src, start, end)`

*Takes `src: string`, `start: number`, `end: number`; returns `ConjunctSpan`.*

- Computes `s` as `start`.
- Computes `e` as `end`.
- **For s < e && /\s/.test(src[s]):**
  - Increments `s`.
- **For e > s && /\s/.test(src[e - 1]):**
  - Decrements `e`.
- Returns `{ start: s, end: e, text: src.slice(s, e) }`.

*Source: [mutate.ts:153–160](../../../../packages/vibestack/src/mutate.ts#L153-L160)*

### `enclosesWholeSpan(qnt, start, end)`

*Takes `qnt: string`, `start: number`, `end: number`; returns `boolean`.*

- Computes `depth` as `0`.
- **For let i = start; i < end - 1; i++:**
  - Calls `scanNext(qnt, i)` — Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`. (as `next`).
  - **If** `next` exceeds `i + 1`:
    - Updates `i = next - 1`.
    - Reads `continue;`.
  - **If** `"([{".includes(qnt[i])`:
    - Increments `depth`.
  - **Otherwise:**
    - If `")]}".includes(qnt[i])`, decrements `depth`.
  - Returns `false` if `depth` is `0`.
- Returns `true`.

*Source: [mutate.ts:162–172](../../../../packages/vibestack/src/mutate.ts#L162-L172)*

### `splitTopLevelSpans(qnt, start, end, matchSeparator)`

*Takes `qnt: string`, `start: number`, `end: number`, `matchSeparator: (i: number) => number`; returns `ConjunctSpan[]`.*

- Computes `parts` as `[]`.
- Computes `partStart` as `start`.
- Computes `depth` as `0`.
- **For let i = start; i < end; i++:**
  - Calls `scanNext(qnt, i)` — Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`. (as `next`).
  - **If** `next` exceeds `i + 1`:
    - Updates `i = next - 1`.
    - Reads `continue;`.
  - Computes `ch` as `qnt[i]`.
  - **If** `"([{".includes(ch)`:
    - Increments `depth`.
  - **Otherwise:**
    - **If** `")]}".includes(ch)`:
      - Decrements `depth`.
    - **Otherwise:**
      - **If** `depth` is `0`:
        - Calls `matchSeparator(i)` (as `sepLen`).
        - **If** `sepLen` exceeds `0`:
          - Calls `trimSpan(qnt, partStart, i)` (as `piece`).
          - If `piece.text`, calls `parts.push(piece)`.
          - Updates `partStart = i + sepLen`.
          - Updates `i += sepLen - 1`.
- Calls `trimSpan(qnt, partStart, end)` (as `last`).
- If `last.text`, calls `parts.push(last)`.
- Returns `parts`.

*Source: [mutate.ts:174–202](../../../../packages/vibestack/src/mutate.ts#L174-L202)*

### `extractConjunctSpans(qnt, span)`

Extract top-level `and` conjunct spans from a Quint definition body (`a and b` or `and { a, b }`).

*Takes `qnt: string`, `span: { start: number; end: number }`; returns `ConjunctSpan[]`.*

- Calls `trimSpan(qnt, span.start, span.end)` (as `{ start, end }`).
- If `qnt[start]` is "{" and `qnt[end - 1]` is "}" and `enclosesWholeSpan(qnt, start, end)`, updates `{ start, end } = trimSpan(qnt, start + 1, end - 1)`.
- **For start < end && /^val\s+\w+\s*=/.test(qnt.slice(start, end)):**
  - Calls `qnt.indexOf("\n", start)` (as `nl`).
  - If `nl` is below `0` or `nl` is at least `end`, reads `break;`.
  - Updates `{ start, end } = trimSpan(qnt, nl + 1, end)`.
- **For qnt[start] === "(" && qnt[end - 1] === ")" && enclosesWhole…:**
  - Updates `{ start, end } = trimSpan(qnt, start + 1, end - 1)`.
- Calls `/^and\s*\{/.exec(qnt.slice(start, end))` (as `andBlock`).
- If `andBlock` and `qnt[end - 1]` is "}", returns the result of `splitTopLevelSpans(qnt, start + andBlock[0].length, end - 1, (i) => (qnt[i] === "," ? 1…`.
- Returns the result of `splitTopLevelSpans(qnt, start, end, (i) => ( qnt.startsWith("and", i) && (i === start |…`.

*Source: [mutate.ts:205–233](../../../../packages/vibestack/src/mutate.ts#L205-L233)*

### `runWithConcurrency(items, limit, worker)`

*Takes `items: readonly T[]`, `limit: number`, `worker: (item: T) => Promise<R>`; asynchronously returns `Promise<R[]>`.*

- Computes `results` as `new Array(items.length)`.
- Computes `cursor` as `0`.
- Computes `run` as `async () => { while (cursor < items.length) { const idx = cursor++; results[idx] = …`.
- Calls `Math.max(1, Math.min(limit, items.length))` (as `n`).
- Awaits `allDone(Array.from({ length: n }, () => run()))`.
- Returns `results`.

*Source: [mutate.ts:235–247](../../../../packages/vibestack/src/mutate.ts#L235-L247)*

### `relativeWithin(parentDir, childFile)`

*Takes `parentDir: string`, `childFile: string`; returns `string | undefined`.*

Calls `path.relative(parentDir, childFile)` (as `rel`), returns `undefined` if `rel` is missing or false or `rel.startsWith("..")` or `path.isAbsolute(rel)`, and returns the result of `rel.split(path.sep).join("/")`.

*Source: [mutate.ts:249–253](../../../../packages/vibestack/src/mutate.ts#L249-L253)*

### `resolveScratchRelPath(resolvedSpec, cwd, specText)`

*Takes `resolvedSpec: string`, `cwd: string`, `specText: string`; returns `string`.*

- Computes `configuredSpecDir` as `"spec"`.
- Tries to updates `configuredSpecDir = loadConfig(cwd).spec.dir`; if that fails, handles it with ``.
- Calls `relativeWithin(path.resolve(cwd, configuredSpecDir), resolvedSpec)` (as `fromCwdSpec`).
- Returns `fromCwdSpec` if `fromCwdSpec`.
- **For let cur = path.dirname(resolv…; ; cur = path.dirname(cur):**
  - **If** `path.basename(cur)` is "spec":
    - Calls `relativeWithin(cur, resolvedSpec)` (as `rel`).
    - Returns `rel` if `rel`.
  - **If** `fs.existsSync(path.join(cur, "vibestack.json"))`:
    - Computes `ancestorSpecDir` as `"spec"`.
    - Tries to updates `ancestorSpecDir = loadConfig(cur).spec.dir`; if that fails, handles it with ``.
    - Calls `relativeWithin(path.resolve(cur, ancestorSpecDir), resolvedSpec)` (as `rel`).
    - Returns `rel` if `rel`.
  - Calls `path.dirname(cur)` (as `parent`).
  - If `parent` is `cur`, reads `break;`.
- Computes `maxParentDepth` as `0`.
- **For const m of specText.matchAll(/\bimport\s+[\w.*]+(?:\s+as\s+\…:**
  - Computes `target` as `m[1]`.
  - If `isStd(target)` or `target.startsWith("std/")`, reads `continue;`.
  - Computes `depth` as `0`.
  - **For const seg of target.split("/"):**
    - **If** `seg` is "..":
      - Increments `depth`.
    - **Otherwise:**
      - If `seg` is not ".", reads `break;`.
  - If `depth` exceeds `maxParentDepth`, updates `maxParentDepth = depth`.
- Returns ``${"sub/".repeat(maxParentDepth)}${path.basename(resolvedSpec)}``.

*Source: [mutate.ts:255–292](../../../../packages/vibestack/src/mutate.ts#L255-L292)*

### `mutateSpec(specPath, opts)`

*Takes `specPath: string`, `opts: MutateOptions`; asynchronously returns `Promise<MutateResult>`.*

- Computes `cwd` as `opts.cwd ?? process.cwd()`.
- Computes `samples` as `opts.samples ?? 2000`.
- Computes `steps` as `opts.steps ?? 20`.
- Computes `checkInvariants` as `opts.checkInvariants ?? true`.
- Computes `concurrency` as `opts.concurrency ?? Math.min(4, os.availableParallelism())`.
- Calls `path.resolve(cwd, specPath)` (as `resolved`).
- Throws `Error` (``spec not found: ${specPath}``) if `!fs.existsSync(resolved)` or `!fs.statSync(resolved).isFile()`.
- Calls `fs.readFileSync(resolved, "utf8")` (as `specText`).
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-mutate-"))` (as `scratch`).
- **Runs with guaranteed cleanup:**
  - Calls `path.join(scratch, "spec")` (as `specDir`).
  - Calls `fs.mkdirSync(specDir, { recursive: true })`.
  - Calls `resolveScratchRelPath(resolved, cwd, specText)` (as `relInsideSpec`).
  - Computes `relFile` as ``spec/${relInsideSpec}``.
  - Calls `path.join(scratch, relFile)` (as `destFile`).
  - Calls `fs.mkdirSync(path.dirname(destFile), { recursive: true })`.
  - Calls `fs.writeFileSync(destFile, specText)`.
  - Calls `copyLocalImports(specText, path.dirname(resolved), path.dirname(destFile), new Set([res…`.
  - Awaits `compileScratchSpecs(scratch)` (as `{ specs, models }`).
  - Calls `specs.find((s) => s.file === relFile)` (as `spec`).
  - Calls `models.get(spec.name)` (as `model`).
  - Computes `targets` as `[]`.
  - Computes `collectTarget` as `(defName: string, kind: "guard" | "invariant") => { const irDef = model.ir.funs.fin…`.
  - Computes `guardNames` as `[...new Set(model.transitions.flatMap((t) => (t.guard ? [t.guard] : [])))]`.
  - **For const g of guardNames:**
    - Calls `collectTarget(g, "guard")`.
  - **If** `checkInvariants`:
    - **For const a of model.always:**
      - Calls `collectTarget(a, "invariant")`.
    - **For const s of model.steps:**
      - Calls `collectTarget(s.name, "invariant")`.
  - Reads `interface MutantJob { def: string; kind: "guard" | "invariant"; conjunctIndex: number; …`.
  - Calls `targets.flatMap((t) => t.spans.map((span, conjunctIndex) => ({ def: t.def, kind: t.kind…` (as `jobs`).
  - Calls `harnessFiles(spec, specs, model)` (as `baseFiles`).
  - Calls `fs.readFileSync(LIB_FILE, "utf8")` (as `lib`).
  - Awaits `runWithConcurrency(jobs, concurrency, async (job): Promise<MutantOutcome> => { const mu…` (as `outcomes`).
  - Computes `killed` as `outcomes.filter((m) => m.status === "killed").length`.
  - Computes `survived` as `outcomes.length - killed`.
  - Returns `{ spec: specPath, total: outcomes.length, killed, survived, mutants: outcomes }`.
  **Always afterwards:** calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [mutate.ts:294–459](../../../../packages/vibestack/src/mutate.ts#L294-L459)*

### `runMutateCommand(args, cwd)`

*Takes `args: string[]`; asynchronously returns `Promise<number>`.*

- Calls `args.includes("--json")` (as `json`).
- Calls `args.includes("--no-invariants")` (as `noInvariants`).
- Computes `samples` as `undefined`.
- Computes `steps` as `undefined`.
- Computes `concurrency` as `undefined`.
- Computes `positional` as `[]`.
- **For let i = 0; i < args.length; i++:**
  - Computes `arg` as `args[i]`.
  - If `arg` is "--json" or `arg` is "--no-invariants", reads `continue;`.
  - **If** `arg` is "--samples" and `i + 1` is below `args.length`:
    - Updates `samples = Number(args[++i])`.
    - Reads `continue;`.
  - **If** `arg.startsWith("--samples=")`:
    - Updates `samples = Number(arg.slice("--samples=".length))`.
    - Reads `continue;`.
  - **If** `arg` is "--steps" and `i + 1` is below `args.length`:
    - Updates `steps = Number(args[++i])`.
    - Reads `continue;`.
  - **If** `arg.startsWith("--steps=")`:
    - Updates `steps = Number(arg.slice("--steps=".length))`.
    - Reads `continue;`.
  - **If** `arg` is "--concurrency" and `i + 1` is below `args.length`:
    - Updates `concurrency = Number(args[++i])`.
    - Reads `continue;`.
  - **If** `arg.startsWith("--concurrency=")`:
    - Updates `concurrency = Number(arg.slice("--concurrency=".length))`.
    - Reads `continue;`.
  - Throws `Error` (``unknown option for mutate: ${arg}``) if `arg.startsWith("-")`.
  - Calls `positional.push(arg)`.
- Throws `Error` if `positional.length` is not `1`.
- Awaits `mutateSpec(positional[0], { cwd, samples, steps, concurrency, checkInvariants: !noInvar…` (as `res`).
- **If** `json`:
  - Calls `console.log(JSON.stringify(res, null, 2))`.
- **Otherwise:**
  - Calls `console.log(`${res.survived === 0 ? "✓" : "!"} mutate ${res.spec}: ${res.killed}/${res.…`.
  - **For const m of res.mutants:**
    - If `m.status` is "survived", calls `console.log(` survived: ${m.def}[${m.conjunctIndex}] \`${m.expr}\` — ${m.hint ?? ""}`)`.
- Returns `res.survived === 0 ? 0 : 1`.

*Source: [mutate.ts:461–495](../../../../packages/vibestack/src/mutate.ts#L461-L495)*
