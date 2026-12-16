# Module Specification: `mutate.ts`

- **Source:** `packages/vibestack/src/mutate.ts` (TypeScript, rev `8aa69f1097ab`)
- **Coverage:** 18 explained · 0 partial · 0 opaque (18 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `MutateOptions` | `cwd?: string`, `samples?: number`, `steps?: number`, `checkInvariants?: boolean`, `concurrency?: number` | `mutate.ts:L19-L29` |
| export interface | `MutantOutcome` | readonly `def: string`, readonly `kind: "guard" \| "invariant"`, readonly `conjunctIndex: number`, readonly `expr: string`, readonly `status: "killed" \| "survived"`, readonly `hint?: string` | `mutate.ts:L31-L38` |
| export interface | `MutateResult` | readonly `spec: string`, readonly `total: number`, readonly `killed: number`, readonly `survived: number`, readonly `mutants: readonly MutantOutcome[]` | `mutate.ts:L40-L46` |
| interface | `ConjunctSpan` | `start: number`, `end: number`, `text: string` | `mutate.ts:L79-L83` |

## Behaviors

### `extractDafnyBoolFn` (function)

- **Inputs:** `dfy: string`, `fnName: string`
- **Contract (declared/inferred):** Returns `{ source: string; paramDecl: string; paramNames: string[]; } | undefined`

**Execution sequence:**
1. Stores as `lines`: Calls `dfy.split("\n")`.
2. Sets `headerRe` to `new RegExp(`^(?:function|predicate)\\s+${fnName.replace(/[.*+?^${}()|[\]\\]/g, "\\$…`.
3. **Loops (for)** over `let i = 0; i < lines.length; i += 1`:
   1. Stores as `match`: Calls `headerRe.exec(lines[i]!.trim())`.
   2. **If** `!match`:
      1. **[Opaque expression]** `continue;` (`mutate.ts:L53`).
   3. Stores as `endLine`: Calls `findCodeBraceBlockEnd(lines, i, ".dfy")`.
   4. Stores as `source`: Calls `lines.slice(i, endLine).join("\n")`.
   5. Stores as `paramDecl`: Calls `match[1]!.trim()`.
   6. Sets `paramNames` to `paramDecl ? paramDecl.split(",").map((part) => part.split(":")[0]!.trim()).filter(B…`.
   7. Returns `{ source, paramDecl, paramNames }`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`mutate.ts:L48-L63`, status: explained)</summary>

- Raw return type: `{ source: string; paramDecl: string; paramNames: string[]; } | undefined`
- Source span: `packages/vibestack/src/mutate.ts:48-63` (offsets `1755..2544`, hash `205cfdaa17e6`)

</details>

### `stripDafnyEnsuresLemmas` (function)

- **Inputs:** `dfy: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `lines`: Calls `dfy.split("\n")`.
2. Sets `kept` to `[]`.
3. **Loops (for)** over `let i = 0; i < lines.length; i += 1`:
   1. **If** `/^\s*lemma\s+\w+_ensures\b/.test(lines[i]!)`:
      1. Stores as `endLine`: Calls `findCodeBraceBlockEnd(lines, i, ".dfy")`.
      2. Mutates state: i = Math.max(i, endLine - 1).
      3. **[Opaque expression]** `continue;` (`mutate.ts:L72`).
   2. Calls `kept.push(lines[i]!)`.
4. Returns result of: Calls `kept.join("\n")`.

<details>
<summary>Details & Provenance (`mutate.ts:L65-L77`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/mutate.ts:65-77` (offsets `2546..2943`, hash `9107d970595a`)

</details>

### `flatAnd` (function)

- **Inputs:** `e: Json`
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Sets `cur` to `e`.
2. **Loops (while)** over `cur?.kind === "let"`:
   1. Mutates state: cur = cur.expr.
3. **If** `cur?.kind === "app" && cur.opcode === "and"`:
   1. Returns result of: Calls `cur.args.flatMap(flatAnd)`.
4. Returns `cur ? [cur] : []`.

<details>
<summary>Details & Provenance (`mutate.ts:L85-L90`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `packages/vibestack/src/mutate.ts:85-90` (offsets `3021..3231`, hash `a5dc7f58af6e`)

</details>

### `scanNext` (function)

- **Author intent (jsdoc):** Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.
- **Inputs:** `src: string`, `i: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `ch` to `src[i]`.
2. **If** `ch === "/" && src[i + 1] === "/"`:
   1. Stores as `nl`: Calls `src.indexOf("\n", i + 2)`.
   2. Returns `nl < 0 ? src.length : nl`.
3. **If** `ch === '"'`:
   1. **Loops (for)** over `let j = i + 1; j < src.length; j++`:
      1. **If** `src[j] === "\\"`:
         1. Mutates state: Increments `j`.
         2. **[Opaque expression]** `continue;` (`mutate.ts:L101`).
      2. **If** `src[j] === '"'`:
         1. Returns `j + 1`.
   2. Returns `src.length`.
4. Returns `i + 1`.

<details>
<summary>Details & Provenance (`mutate.ts:L93-L107`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/mutate.ts:93-107` (offsets `3342..3742`, hash `39c0fdb4696d`)

</details>

### `findDefBodySpan` (function)

- **Inputs:** `qnt: string`, `defName: string`
- **Contract (declared/inferred):** Returns `{ start: number; end: number; } | undefined`

**Execution sequence:**
1. Sets `re` to `new RegExp(`^([ \\t]*)pure\\s+def\\s+${defName}\\b`, "m")`.
2. Stores as `m`: Calls `re.exec(qnt)`.
3. **If** `!m`:
   1. Returns `undefined`.
4. Sets `i` to `m.index + m[0].length`.
5. Sets `depth` to `0`.
6. Sets `eqPos` to `-1`.
7. **Loops (while)** over `i < qnt.length`:
   1. Stores as `next`: Calls `scanNext(qnt, i)`. *(callee intent: Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.)*
   2. **If** `next > i + 1`:
      1. Mutates state: i = next.
      2. **[Opaque expression]** `continue;` (`mutate.ts:L118`).
   3. Sets `ch` to `qnt[i]`.
   4. **If** `"([{".includes(ch)`:
      1. Mutates state: Increments `depth`.
      **Otherwise:**
         1. **If** `")]}".includes(ch)`:
            1. Mutates state: depth = Math.max(0, depth - 1).
            **Otherwise:**
               1. **If** `depth === 0 && ch === "=" && qnt[i + 1] !== "=" && qnt[i - 1] !== "!" && qnt[i …`:
                  1. Mutates state: eqPos = i.
                  2. **[Opaque expression]** `break;` (`mutate.ts:L124`).
   5. Mutates state: Increments `i`.
8. **If** `eqPos < 0`:
   1. Returns `undefined`.
9. Sets `bodyStart` to `eqPos + 1`.
10. Sets `end` to `qnt.length`.
11. Sets `cur` to `bodyStart`.
12. Mutates state: depth = 0.
13. **Loops (while)** over `cur < qnt.length`:
   1. Stores as `next`: Calls `scanNext(qnt, cur)`. *(callee intent: Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.)*
   2. **If** `next > cur + 1`:
      1. Mutates state: cur = next.
      2. **[Opaque expression]** `continue;` (`mutate.ts:L135`).
   3. Sets `ch` to `qnt[cur]`.
   4. **If** `"([{".includes(ch)`:
      1. Mutates state: Increments `depth`.
      **Otherwise:**
         1. **If** `")]}".includes(ch)`:
            1. **If** `depth === 0`:
               1. Mutates state: end = cur.
               2. **[Opaque expression]** `break;` (`mutate.ts:L139`).
            2. Mutates state: Decrements `depth`.
            **Otherwise:**
               1. **If** `depth === 0 && ch === "\n"`:
                  1. Stores as `rest`: Calls `qnt.slice(cur + 1)`.
                  2. **If** `/^[ \t]*(?:pure\s+(?:def|val)|type\s|import\s|const\s|\})/.test(rest)`:
                     1. Mutates state: end = cur.
                     2. **[Opaque expression]** `break;` (`mutate.ts:L145`).
   5. Mutates state: Increments `cur`.
14. Returns `{ start: bodyStart, end }`.

<details>
<summary>Details & Provenance (`mutate.ts:L109-L151`, status: explained)</summary>

- Raw return type: `{ start: number; end: number; } | undefined`
- Source span: `packages/vibestack/src/mutate.ts:109-151` (offsets `3744..5117`, hash `79da8fef692e`)

</details>

### `trimSpan` (function)

- **Inputs:** `src: string`, `start: number`, `end: number`
- **Contract (declared/inferred):** Returns `ConjunctSpan`

**Execution sequence:**
1. Sets `s` to `start`.
2. Sets `e` to `end`.
3. **Loops (while)** over `s < e && /\s/.test(src[s])`:
   1. Mutates state: Increments `s`.
4. **Loops (while)** over `e > s && /\s/.test(src[e - 1])`:
   1. Mutates state: Decrements `e`.
5. Returns `{ start: s, end: e, text: src.slice(s, e) }`.

<details>
<summary>Details & Provenance (`mutate.ts:L153-L160`, status: explained)</summary>

- Raw return type: `ConjunctSpan`
- Source span: `packages/vibestack/src/mutate.ts:153-160` (offsets `5119..5443`, hash `0bd2cadc8d98`)

</details>

### `enclosesWholeSpan` (function)

- **Inputs:** `qnt: string`, `start: number`, `end: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `depth` to `0`.
2. **Loops (for)** over `let i = start; i < end - 1; i++`:
   1. Stores as `next`: Calls `scanNext(qnt, i)`. *(callee intent: Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.)*
   2. **If** `next > i + 1`:
      1. Mutates state: i = next - 1.
      2. **[Opaque expression]** `continue;` (`mutate.ts:L166`).
   3. **If** `"([{".includes(qnt[i])`:
      1. Mutates state: Increments `depth`.
      **Otherwise:**
         1. **If** `")]}".includes(qnt[i])`:
            1. Mutates state: Decrements `depth`.
   4. **If** `depth === 0`:
      1. Returns `false`.
3. Returns `true`.

<details>
<summary>Details & Provenance (`mutate.ts:L162-L172`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/mutate.ts:162-172` (offsets `5445..5810`, hash `37ecafeb3589`)

</details>

### `splitTopLevelSpans` (function)

- **Inputs:** `qnt: string`, `start: number`, `end: number`, `matchSeparator: (i: number) => number`
- **Contract (declared/inferred):** Returns `ConjunctSpan[]`

**Execution sequence:**
1. Sets `parts` to `[]`.
2. Sets `partStart` to `start`.
3. Sets `depth` to `0`.
4. **Loops (for)** over `let i = start; i < end; i++`:
   1. Stores as `next`: Calls `scanNext(qnt, i)`. *(callee intent: Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`.)*
   2. **If** `next > i + 1`:
      1. Mutates state: i = next - 1.
      2. **[Opaque expression]** `continue;` (`mutate.ts:L185`).
   3. Sets `ch` to `qnt[i]`.
   4. **If** `"([{".includes(ch)`:
      1. Mutates state: Increments `depth`.
      **Otherwise:**
         1. **If** `")]}".includes(ch)`:
            1. Mutates state: Decrements `depth`.
            **Otherwise:**
               1. **If** `depth === 0`:
                  1. Stores as `sepLen`: Calls `matchSeparator(i)`.
                  2. **If** `sepLen > 0`:
                     1. Stores as `piece`: Calls `trimSpan(qnt, partStart, i)`.
                     2. **If** `piece.text`:
                        1. Calls `parts.push(piece)`.
                     3. Mutates state: partStart = i + sepLen.
                     4. Mutates state: i += sepLen - 1.
5. Stores as `last`: Calls `trimSpan(qnt, partStart, end)`.
6. **If** `last.text`:
   1. Calls `parts.push(last)`.
7. Returns `parts`.

<details>
<summary>Details & Provenance (`mutate.ts:L174-L202`, status: explained)</summary>

- Raw return type: `ConjunctSpan[]`
- Source span: `packages/vibestack/src/mutate.ts:174-202` (offsets `5812..6611`, hash `d5704c60483a`)

</details>

### `extractConjunctSpans` (function)

- **Author intent (jsdoc):** Extract top-level `and` conjunct spans from a Quint definition body (`a and b` or `and { a, b }`).
- **Inputs:** `qnt: string`, `span: { start: number; end: number }`
- **Contract (declared/inferred):** Returns `ConjunctSpan[]`

**Execution sequence:**
1. Stores as `{ start, end }`: Calls `trimSpan(qnt, span.start, span.end)`.
2. **If** `qnt[start] === "{" && qnt[end - 1] === "}" && enclosesWholeSpan(qnt, start, end)`:
   1. Mutates state: { start, end } = trimSpan(qnt, start + 1, end - 1).
3. **Loops (while)** over `start < end && /^val\s+\w+\s*=/.test(qnt.slice(start, end))`:
   1. Stores as `nl`: Calls `qnt.indexOf("\n", start)`.
   2. **If** `nl < 0 || nl >= end`:
      1. **[Opaque expression]** `break;` (`mutate.ts:L212`).
   3. Mutates state: { start, end } = trimSpan(qnt, nl + 1, end).
4. **Loops (while)** over `qnt[start] === "(" && qnt[end - 1] === ")" && enclosesWhole…`:
   1. Mutates state: { start, end } = trimSpan(qnt, start + 1, end - 1).
5. Stores as `andBlock`: Calls `/^and\s*\{/.exec(qnt.slice(start, end))`.
6. **If** `andBlock && qnt[end - 1] === "}"`:
   1. Returns result of: Calls `splitTopLevelSpans(qnt, start + andBlock[0].length, end - 1, (i) => (qnt[i] === "," ? 1…`.
7. Returns result of: Calls `splitTopLevelSpans(qnt, start, end, (i) => ( qnt.startsWith("and", i) && (i === start |…`.

<details>
<summary>Details & Provenance (`mutate.ts:L205-L233`, status: explained)</summary>

- Raw return type: `ConjunctSpan[]`
- Source span: `packages/vibestack/src/mutate.ts:205-233` (offsets `6719..7876`, hash `cec7bc8cb3c8`)

</details>

### `runWithConcurrency` (function)

- **Inputs:** `items: readonly T[]`, `limit: number`, `worker: (item: T) => Promise<R>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<R[]>`

**Execution sequence:**
1. Sets `results` to `new Array(items.length)`.
2. Sets `cursor` to `0`.
3. Sets `run` to `async () => { while (cursor < items.length) { const idx = cursor++; results[idx] = …`.
4. Stores as `n`: Calls `Math.max(1, Math.min(limit, items.length))`.
5. Awaits `allDone(Array.from({ length: n }, () => run()))`.
6. Returns `results`.

<details>
<summary>Details & Provenance (`mutate.ts:L235-L247`, status: explained)</summary>

- Raw return type: `Promise<R[]>`
- Source span: `packages/vibestack/src/mutate.ts:235-247` (offsets `7878..8351`, hash `c7202577b955`)

</details>

### `relativeWithin` (function)

- **Inputs:** `parentDir: string`, `childFile: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `rel`: Calls `path.relative(parentDir, childFile)`.
2. **If** `!rel || rel.startsWith("..") || path.isAbsolute(rel)`:
   1. Returns `undefined`.
3. Returns result of: Calls `rel.split(path.sep).join("/")`.

<details>
<summary>Details & Provenance (`mutate.ts:L249-L253`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/mutate.ts:249-253` (offsets `8353..8607`, hash `77795951f4a1`)

</details>

### `resolveScratchRelPath` (function)

- **Inputs:** `resolvedSpec: string`, `cwd: string`, `specText: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `configuredSpecDir` to `"spec"`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: configuredSpecDir = loadConfig(cwd).spec.dir.
   **On failure** (`any exception`): handles via `undefined`.
3. Stores as `fromCwdSpec`: Calls `relativeWithin(path.resolve(cwd, configuredSpecDir), resolvedSpec)`.
4. **If** `fromCwdSpec`:
   1. Returns `fromCwdSpec`.
5. **Loops (for)** over `let cur = path.dirname(resolv…; ; cur = path.dirname(cur)`:
   1. **If** `path.basename(cur) === "spec"`:
      1. Stores as `rel`: Calls `relativeWithin(cur, resolvedSpec)`.
      2. **If** `rel`:
         1. Returns `rel`.
   2. **If** `fs.existsSync(path.join(cur, "vibestack.json"))`:
      1. Sets `ancestorSpecDir` to `"spec"`.
      2. **Runs protected scope** with failure handling:
         1. Mutates state: ancestorSpecDir = loadConfig(cur).spec.dir.
         **On failure** (`any exception`): handles via `undefined`.
      3. Stores as `rel`: Calls `relativeWithin(path.resolve(cur, ancestorSpecDir), resolvedSpec)`.
      4. **If** `rel`:
         1. Returns `rel`.
   3. Stores as `parent`: Calls `path.dirname(cur)`.
   4. **If** `parent === cur`:
      1. **[Opaque expression]** `break;` (`mutate.ts:L277`).
6. Sets `maxParentDepth` to `0`.
7. **Loops (for-of)** over `const m of specText.matchAll(/\bimport\s+[\w.*]+(?:\s+as\s+\…`:
   1. Sets `target` to `m[1]`.
   2. **If** `isStd(target) || target.startsWith("std/")`:
      1. **[Opaque expression]** `continue;` (`mutate.ts:L283`).
   3. Sets `depth` to `0`.
   4. **Loops (for-of)** over `const seg of target.split("/")`:
      1. **If** `seg === ".."`:
         1. Mutates state: Increments `depth`.
         **Otherwise:**
            1. **If** `seg !== "."`:
               1. **[Opaque expression]** `break;` (`mutate.ts:L287`).
   5. **If** `depth > maxParentDepth`:
      1. Mutates state: maxParentDepth = depth.
8. Returns ``${"sub/".repeat(maxParentDepth)}${path.basename(resolvedSpec)}``.

<details>
<summary>Details & Provenance (`mutate.ts:L255-L292`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/mutate.ts:255-292` (offsets `8609..10036`, hash `f8b63c80e44b`)

</details>

### `mutateSpec` (exported function)

- **Inputs:** `specPath: string`, `opts: MutateOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<MutateResult>`

**Execution sequence:**
1. Sets `cwd` to `opts.cwd ?? process.cwd()`.
2. Sets `samples` to `opts.samples ?? 2000`.
3. Sets `steps` to `opts.steps ?? 20`.
4. Sets `checkInvariants` to `opts.checkInvariants ?? true`.
5. Sets `concurrency` to `opts.concurrency ?? Math.min(4, os.availableParallelism())`.
6. Stores as `resolved`: Calls `path.resolve(cwd, specPath)`.
7. **If** `!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()`:
   1. **Throws** `new Error(`spec not found: ${specPath}`)`.
8. Stores as `specText`: Calls `fs.readFileSync(resolved, "utf8")`.
9. Stores as `scratch`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-mutate-"))`.
10. **Ensures cleanup afterwards** around:
   1. Stores as `specDir`: Calls `path.join(scratch, "spec")`.
   2. Calls `fs.mkdirSync(specDir, { recursive: true })`.
   3. Stores as `relInsideSpec`: Calls `resolveScratchRelPath(resolved, cwd, specText)`.
   4. Sets `relFile` to ``spec/${relInsideSpec}``.
   5. Stores as `destFile`: Calls `path.join(scratch, relFile)`.
   6. Calls `fs.mkdirSync(path.dirname(destFile), { recursive: true })`.
   7. Calls `fs.writeFileSync(destFile, specText)`.
   8. Calls `copyLocalImports(specText, path.dirname(resolved), path.dirname(destFile), new Set([res…`.
   9. Stores as `{ specs, models }`: Awaits `compileScratchSpecs(scratch)`.
   10. Stores as `spec`: Calls `specs.find((s) => s.file === relFile)`.
   11. Stores as `model`: Calls `models.get(spec.name)`.
   12. Sets `targets` to `[]`.
   13. Sets `collectTarget` to `(defName: string, kind: "guard" | "invariant") => { const irDef = model.ir.funs.fin…`.
   14. Sets `guardNames` to `[...new Set(model.transitions.flatMap((t) => (t.guard ? [t.guard] : [])))]`.
   15. **Loops (for-of)** over `const g of guardNames`:
      1. Calls `collectTarget(g, "guard")`.
   16. **If** `checkInvariants`:
      1. **Loops (for-of)** over `const a of model.always`:
         1. Calls `collectTarget(a, "invariant")`.
      2. **Loops (for-of)** over `const s of model.steps`:
         1. Calls `collectTarget(s.name, "invariant")`.
   17. **[Opaque expression]** `interface MutantJob { def: string; kind: "guard" | "invariant"; conjunctIndex: number; …` (`mutate.ts:L343-L348`).
   18. Stores as `jobs`: Calls `targets.flatMap((t) => t.spans.map((span, conjunctIndex) => ({ def: t.def, kind: t.kind…`.
   19. Stores as `baseFiles`: Calls `harnessFiles(spec, specs, model)`.
   20. Stores as `lib`: Calls `fs.readFileSync(LIB_FILE, "utf8")`.
   21. Stores as `outcomes`: Awaits `runWithConcurrency(jobs, concurrency, async (job): Promise<MutantOutcome> => { const mu…`.
   22. Sets `killed` to `outcomes.filter((m) => m.status === "killed").length`.
   23. Sets `survived` to `outcomes.length - killed`.
   24. Returns `{ spec: specPath, total: outcomes.length, killed, survived, mutants: outcomes }`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(scratch, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`mutate.ts:L294-L459`, status: explained)</summary>

- Raw return type: `Promise<MutateResult>`
- Source span: `packages/vibestack/src/mutate.ts:294-459` (offsets `10038..17380`, hash `24c056778335`)

</details>

### `runMutateCommand` (exported function)

- **Inputs:** `args: string[]`, `cwd: any`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `json`: Calls `args.includes("--json")`.
2. Stores as `noInvariants`: Calls `args.includes("--no-invariants")`.
3. Sets `samples` to `undefined`.
4. Sets `steps` to `undefined`.
5. Sets `concurrency` to `undefined`.
6. Sets `positional` to `[]`.
7. **Loops (for)** over `let i = 0; i < args.length; i++`:
   1. Sets `arg` to `args[i]`.
   2. **If** `arg === "--json" || arg === "--no-invariants"`:
      1. **[Opaque expression]** `continue;` (`mutate.ts:L470`).
   3. **If** `arg === "--samples" && i + 1 < args.length`:
      1. Mutates state: samples = Number(args[++i]).
      2. **[Opaque expression]** `continue;` (`mutate.ts:L471`).
   4. **If** `arg.startsWith("--samples=")`:
      1. Mutates state: samples = Number(arg.slice("--samples=".length)).
      2. **[Opaque expression]** `continue;` (`mutate.ts:L472`).
   5. **If** `arg === "--steps" && i + 1 < args.length`:
      1. Mutates state: steps = Number(args[++i]).
      2. **[Opaque expression]** `continue;` (`mutate.ts:L473`).
   6. **If** `arg.startsWith("--steps=")`:
      1. Mutates state: steps = Number(arg.slice("--steps=".length)).
      2. **[Opaque expression]** `continue;` (`mutate.ts:L474`).
   7. **If** `arg === "--concurrency" && i + 1 < args.length`:
      1. Mutates state: concurrency = Number(args[++i]).
      2. **[Opaque expression]** `continue;` (`mutate.ts:L475`).
   8. **If** `arg.startsWith("--concurrency=")`:
      1. Mutates state: concurrency = Number(arg.slice("--concurrency=".length)).
      2. **[Opaque expression]** `continue;` (`mutate.ts:L476`).
   9. **If** `arg.startsWith("-")`:
      1. **Throws** `new Error(`unknown option for mutate: ${arg}`)`.
   10. Calls `positional.push(arg)`.
8. **If** `positional.length !== 1`:
   1. **Throws** `new Error("usage: vibestack mutate <spec> [--samples <n>] [--steps <n>] [--conc…`.
9. Stores as `res`: Awaits `mutateSpec(positional[0], { cwd, samples, steps, concurrency, checkInvariants: !noInvar…`.
10. **If** `json`:
   1. Calls `console.log(JSON.stringify(res, null, 2))`.
   **Otherwise:**
      1. Calls `console.log(`${res.survived === 0 ? "✓" : "!"} mutate ${res.spec}: ${res.killed}/${res.…`.
      2. **Loops (for-of)** over `const m of res.mutants`:
         1. **If** `m.status === "survived"`:
            1. Calls `console.log(` survived: ${m.def}[${m.conjunctIndex}] \`${m.expr}\` — ${m.hint ?? ""}`)`.
11. Returns `res.survived === 0 ? 0 : 1`.

<details>
<summary>Details & Provenance (`mutate.ts:L461-L495`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/mutate.ts:461-495` (offsets `17382..19279`, hash `36cdde50b7d4`)

</details>
