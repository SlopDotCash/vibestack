# Module Specification: `plugin.ts`

- **Source:** `apps/site/src/docs/plugin.ts` (TypeScript, rev `20a6622926a8`)
- **Coverage:** 38 explained · 1 partial · 0 opaque (39 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `DocFile` | "README.md" \| "SPEC.md" | `plugin.ts:L38` |
| interface | `DocSource` | readonly `file: DocFile`, readonly `base: string`, readonly `group: string`, readonly `intro: string`, readonly `omit: readonly string[]` | `plugin.ts:L40-L46` |
| type | `CompiledDocs` | ReturnType<typeof compileDocs> | `plugin.ts:L456` |

## Behaviors

### `REPOSITORY` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `REPOSITORY`: Calls `path.resolve(import.meta.dirname, "../../../..")`.

<details>
<summary>Details & Provenance (`plugin.ts:L17`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/plugin.ts:17-17` (offsets `726..794`, hash `6b4e7617f43b`)

</details>

### `decoded` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text.replace(/&(?:#(\d{1,7})|#[xX]([\da-fA-F]{1,6})|([A-Za-z][A-Za-z\d]{1,31}));/g, (en…`.

<details>
<summary>Details & Provenance (`plugin.ts:L70-L80`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/plugin.ts:70-80` (offsets `2413..3056`, hash `28222f4066fc`)

</details>

### `tokensOf` (function)

- **Inputs:** `tokens: readonly unknown[] | undefined`
- **Contract (declared/inferred):** Returns `readonly MarkedToken[]`

**Execution sequence:**
1. Returns `tokens ?? []`.

<details>
<summary>Details & Provenance (`plugin.ts:L82-L83`, status: explained)</summary>

- Raw return type: `readonly MarkedToken[]`
- Source span: `apps/site/src/docs/plugin.ts:82-83` (offsets `3058..3186`, hash `5df13395b458`)

</details>

### `lex` (function)

- **Inputs:** `markdown: string`
- **Contract (declared/inferred):** Returns `readonly MarkedToken[]`

**Execution sequence:**
1. Returns result of: Calls `tokensOf(Lexer.lex(markdown))`.

<details>
<summary>Details & Provenance (`plugin.ts:L85`, status: explained)</summary>

- Raw return type: `readonly MarkedToken[]`
- Source span: `apps/site/src/docs/plugin.ts:85-85` (offsets `3188..3276`, hash `04faf8739c29`)

</details>

### `inlines` (function)

- **Inputs:** `tokens: readonly MarkedToken[]`, `resolve: Resolve`
- **Contract (declared/inferred):** Returns `Inline[]`

**Execution sequence:**
1. Returns result of: Calls `tokens.flatMap((token): Inline[] => { switch (token.type) { case "text": return token.t…`.

<details>
<summary>Details & Provenance (`plugin.ts:L87-L130`, status: explained)</summary>

- Raw return type: `Inline[]`
- Source span: `apps/site/src/docs/plugin.ts:87-130` (offsets `3278..4798`, hash `2571291826d6`)

</details>

### `headingSlug` (function)

- **Inputs:** `heading: Tokens.Heading`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `slugOf(plainText(inlines(tokensOf(heading.tokens), UNRESOLVED)))`.

<details>
<summary>Details & Provenance (`plugin.ts:L137`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/plugin.ts:137-137` (offsets `4909..5031`, hash `35b8d6754e7a`)

</details>

### `toBlocks` (function)

- **Inputs:** `tokens: readonly MarkedToken[]`, `resolve: Resolve`
- **Contract (declared/inferred):** Returns `Block[]`

**Execution sequence:**
1. Returns result of: Calls `tokens.flatMap((token): Block[] => { switch (token.type) { case "heading": return [{ ki…`.

<details>
<summary>Details & Provenance (`plugin.ts:L139-L187`, status: explained)</summary>

- Raw return type: `Block[]`
- Source span: `apps/site/src/docs/plugin.ts:139-187` (offsets `5033..6841`, hash `f3a7778aee40`)

</details>

### `pngDimensions` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `{ readonly width: number; readonly height: number; } | undefined`

**Execution sequence:**
1. Stores as `bytes`: Calls `readFileSync(file)`.
2. **If** `bytes.byteLength < 24`:
   1. Returns `undefined`.
3. **If** `bytes[0] !== 0x89 || bytes[1] !== 0x50 || bytes[2] !== 0x4e || bytes[3] !== 0x47`:
   1. Returns `undefined`.
4. Returns `{ width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }`.

<details>
<summary>Details & Provenance (`plugin.ts:L189-L194`, status: explained)</summary>

- Raw return type: `{ readonly width: number; readonly height: number; } | undefined`
- Source span: `apps/site/src/docs/plugin.ts:189-194` (offsets `6843..7213`, hash `a92db65fe64b`)

</details>

### `isAbsolute` (function)

- **Inputs:** `href: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `/^[a-z][a-z0-9+.-]*:/i.test(href)`.

<details>
<summary>Details & Provenance (`plugin.ts:L196`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `apps/site/src/docs/plugin.ts:196-196` (offsets `7215..7286`, hash `c608087ed17a`)

</details>

### `missing` (function)

- **Inputs:** `what: string`
- **Contract (declared/inferred):** Returns `never`

**Execution sequence:**
1. **Throws** `new Error(`The docs figure lost its excerpt: ${what}`)`.

<details>
<summary>Details & Provenance (`plugin.ts:L198-L200`, status: explained)</summary>

- Raw return type: `never`
- Source span: `apps/site/src/docs/plugin.ts:198-200` (offsets `7288..7393`, hash `7fc39a785a74`)

</details>

### `excerptLines` (function)

- **Inputs:** `source: string`, `file: string`, `from: string`, `to: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `all`: Calls `source.split("\n")`.
2. Stores as `start`: Calls `all.findIndex((line) => line.includes(from))`.
3. Stores as `end`: Calls `all.findIndex((line, index) => index >= start && line.includes(to))`.
4. **If** `start === -1 || end === -1`:
   1. Calls `missing(`${file} from "${from}" to "${to}"`)`.
5. Stores as `picked`: Calls `all.slice(start, end + 1)`.
6. Stores as `indent`: Calls `Math.min(...picked.filter((line) => line.trim()).map((line) => /^ */.exec(line)?.[0].le…`.
7. Returns result of: Calls `picked.map((line) => line.slice(indent)).join("\n")`.

<details>
<summary>Details & Provenance (`plugin.ts:L202-L210`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/plugin.ts:202-210` (offsets `7395..7966`, hash `c60d8674d4c2`)

</details>

### `chainOf` (function)

- **Inputs:** `source: string`
- **Contract (declared/inferred):** Returns `{ nodes: string[][]; links: string[]; }`

**Execution sequence:**
1. Stores as `[kind, ...lines]`: Calls `source.trim().split("\n").map((line) => line.trim())`.
2. **If** `kind !== "flowchart LR"`:
   1. Calls `missing(`a left-to-right flowchart, not "${kind}"`)`.
3. Sets `order` to `[]`.
4. Sets `labels` to `new Map<string, string>()`.
5. Stores as `links`: Calls `lines.map((line) => { const [, from = "", fromLabel, link = "", to = "", toLabel] = CHA…`.
6. Returns `{ nodes: order.map((id) => (labels.get(id) ?? id).split("<br/>")), links }`.

<details>
<summary>Details & Provenance (`plugin.ts:L214-L229`, status: explained)</summary>

- Raw return type: `{ nodes: string[][]; links: string[]; }`
- Source span: `apps/site/src/docs/plugin.ts:214-229` (offsets `8066..8897`, hash `36052ddb0f3d`)

</details>

### `buildOrderQuintModule` (function)

- **Inputs:** `watch: (file: string) => void`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `rel` to ``${ORDER}/spec/index.md``.
2. Stores as `abs`: Calls `path.join(REPOSITORY, rel)`.
3. Calls `watch(abs)`.
4. Stores as `orderLines`: Calls `readFileSync(abs, "utf8").split("\n")`.
5. Sets `headingDepth` to `(line: string) => /^(#{1,6}) /.exec(line)?.[1].length ?? 0`.
6. Sets `sectionOf` to `(depth: number, heading: string, within: readonly [number, number] = [0, orderLines…`.
7. **Loops (for-of)** over `const title of Object.values(ORDER_STORIES)`:
   1. Calls `sectionOf(2, title)`.
8. Sets `rules` to `{}`.
9. **Loops (for-of)** over `const [id, storyId, heading] of ORDER_RULES`:
   1. Sets `storyTitle` to `ORDER_STORIES[storyId]`.
   2. **If** `!storyTitle`:
      1. **Throws** `new Error(`Unknown story "${storyId}"`)`.
   3. Stores as `[from, to]`: Calls `sectionOf(3, heading, sectionOf(2, storyTitle))`.
   4. Stores as `open`: Calls `orderLines.indexOf("```quint", from)`.
   5. Stores as `close`: Calls `orderLines.indexOf("```", open + 1)`.
   6. **If** `open === -1 || close === -1 || close >= to`:
      1. **Throws** `new Error(`${rel} has no Quint under "${heading}"`)`.
   7. Stores as `quint`: Calls `orderLines.slice(open + 1, close).join("\n")`.
   8. Sets `kind` to `quint.startsWith("pure def always") ? "always" : quint.startsWith("pure def sometim…`.
   9. Mutates state: rules[id] = { kind, quint }.
10. Returns ``export const ORDER_QUINT_RULES = ${JSON.stringify(rules)};\n``.

<details>
<summary>Details & Provenance (`plugin.ts:L231-L257`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/plugin.ts:231-257` (offsets `8899..10756`, hash `232bc359e2b3`)

</details>

### `emitPagesLiteral` (function)

- **Inputs:** `pages: readonly unknown[]`, `assets: ReadonlyMap<string, string>`
- **Contract (declared/inferred):** Returns `{ readonly imports: readonly string[]; readonly literal: string; }`

**Execution sequence:**
1. Sets `imports` to `[]`.
2. Stores as `literal`: Calls `JSON.stringify(pages)`.
3. Sets `assetIndex` to `0`.
4. **Loops (for-of)** over `const [abs, placeholder] of assets`:
   1. Stores as `quoted`: Calls `JSON.stringify(placeholder)`.
   2. **If** `!literal.includes(quoted)`:
      1. **[Opaque expression]** `continue;` (`plugin.ts:L265`).
   3. Sets `ident` to ``__asset_${String(assetIndex++)}``.
   4. Calls `imports.push(`import ${ident} from ${JSON.stringify(`${abs}?url`)};`)`.
   5. Mutates state: literal = literal.replaceAll(quoted, ident).
5. Returns `{ imports, literal }`.

<details>
<summary>Details & Provenance (`plugin.ts:L259-L271`, status: explained)</summary>

- Raw return type: `{ readonly imports: readonly string[]; readonly literal: string; }`
- Source span: `apps/site/src/docs/plugin.ts:259-271` (offsets `10758..11361`, hash `2f72f91ca81b`)

</details>

### `compileDocs` (function)

- **Inputs:** `watch: (file: string) => void`
- **Contract (declared/inferred):** Returns `{ pages: { path: string; file: DocFile; slug: string; label: string; title: readonly Inline[]; blocks: Block[]; sections: { slug: any; label: string; }[]; }[]; assets: Map<string,…`

**Execution sequence:**
1. Sets `readRepo` to `(rel: string): string => { const abs = path.join(REPOSITORY, rel); watch(abs); retu…`.
2. Sets `assets` to `new Map<string, string>()`.
3. Sets `allowedAssetRoot` to ``${path.join(REPOSITORY, ".github", "assets")}${path.sep}``.
4. Sets `assetToken` to `(rel: string): { readonly src: string; readonly width?: number; readonly height?: n…`.
5. **[Opaque expression]** `interface Draft { readonly source: DocSource; readonly slug: string; readonly path: str…` (`plugin.ts:L298-L303`).
6. Stores as `drafts`: Calls `DOC_SOURCES.flatMap((source) => { const sections: MarkedToken[][] = [[]]; for (const to…`.
7. Sets `anchors` to `new Map<string, string>()`.
8. **Loops (for-of)** over `const draft of drafts`:
   1. **If** `draft.source.omit.includes(draft.slug)`:
      1. **[Opaque expression]** `continue;` (`plugin.ts:L320`).
   2. **If** `!draft.slug`:
      1. Mutates state: Stores `draft.source.file` → `draft.path` in `anchors`.
   3. **Loops (for-of)** over `const token of draft.tokens`:
      1. **If** `token.type !== "heading"`:
         1. **[Opaque expression]** `continue;` (`plugin.ts:L323`).
      2. Stores as `slug`: Calls `headingSlug(token)`.
      3. Sets `key` to ``${draft.source.file}#${slug}``.
      4. **If** `!anchors.has(key)`:
         1. Mutates state: Stores `key` → `slug === draft.slug ? draft.path : `${draft.pat…` in `anchors`.
9. Stores as `unknown`: Calls `DOC_SOURCES.flatMap((source) => source.omit.filter((slug) => !drafts.some((draft) => dr…`.
10. **If** `unknown.length > 0`:
   1. **Throws** `new Error(`The docs leave out sections that do not exist: ${unknown.join(", ")}…`.
11. Stores as `kept`: Calls `drafts.filter((draft) => !draft.source.omit.includes(draft.slug))`.
12. Stores as `taken`: Calls `kept.filter((draft, index) => kept.findIndex((other) => other.path === draft.path) !== …`.
13. **If** `taken.length > 0`:
   1. **Throws** `new Error(`Two docs pages share a path: ${taken.map((draft) => `${draft.source.…`.
14. Sets `resolverFor` to `(file: DocFile): Resolve => ({ link(href) { if (isAbsolute(href)) return { href, ex…`.
15. Stores as `pages`: Calls `kept.map((draft) => { const all = toBlocks(draft.tokens, resolverFor(draft.source.file)…`.
16. Stores as `orderSpec`: Calls `readRepo(`${ORDER}/spec/index.md`)`.
17. Stores as `orderLock`: Calls `readRepo(`${ORDER}/spec/lock.json`)`.
18. Stores as `orderShell`: Calls `readRepo(`${ORDER}/src/app.vibe`)`.
19. Stores as `orderJourney`: Calls `readRepo(`${ORDER}/test/app.test.vibe`)`.
20. Stores as `specTokens`: Calls `lex(orderSpec)`.
21. Sets `afterHeading` to `(heading: string, take: (token: MarkedToken) => boolean): readonly [MarkedToken, Ma…`.
22. Sets `markdownOf` to `(tokens: readonly MarkedToken[]) => tokens.map((token) => token.raw.trimEnd()).join…`.
23. Sets `STORY` to `"Story: Check out"`.
24. Sets `RULE` to `"A payment never exceeds the balance"`.
25. Stores as `[storyHeading, storyQuote]`: Calls `afterHeading(STORY, (token) => token.type === "blockquote")`.
26. Stores as `[ruleHeading, ruleProse]`: Calls `afterHeading(RULE, (token) => token.type === "paragraph")`.
27. Stores as `[, ruleQuint]`: Calls `afterHeading(RULE, (token) => token.type === "code")`.
28. Sets `pipeline` to `[ { id: "story", label: "Story", caption: "A story says what a person wants from th…`.
29. Stores as `stagesPage`: Calls `pages.find((page) => page.file === "SPEC.md" && page.slug === slugOf("Stages of `pnpm c…`.
30. Stores as `stagesTable`: Calls `stagesPage?.blocks.find((block) => block.kind === "table")`.
31. **If** `stagesTable?.kind !== "table"`:
   1. Calls `missing(`SPEC.md, "Stages of \`pnpm check\`"`)`.
32. Stores as `stages`: Calls `stagesTable.rows.map(([stage = [], checks = [], skipped = []]) => ({ stage, checks, ski…`.
33. Stores as `specBlocks`: Calls `pages.filter((page) => page.file === "SPEC.md").flatMap((page) => page.blocks)`.
34. Stores as `reviewAt`: Calls `specBlocks.findIndex((block) => block.kind === "heading" && block.slug === "review")`.
35. Stores as `mermaidBlock`: Calls `specBlocks.slice(reviewAt + 1).find((block) => block.kind === "heading" || (block.kind …`.
36. Sets `reliesSource` to `reviewAt !== -1 && mermaidBlock?.kind === "code" ? mermaidBlock.text : missing("the…`.
37. Stores as `relies`: Calls `chainOf(reliesSource)`.
38. Returns `{ pages, assets, pipeline, stages, relies }`.

<details>
<summary>Details & Provenance (`plugin.ts:L273-L454`, status: partial)</summary>

- Raw return type: `{ pages: { path: string; file: DocFile; slug: string; label: string; title: readonly Inline[]; blocks: Block[]; sections: { slug: any; label: string; }[]; }[]; assets: Map<string,…`
- Source span: `apps/site/src/docs/plugin.ts:273-454` (offsets `11363..20128`, hash `83b9db694058`)

</details>

### `buildDocsModule` (function)

- **Inputs:** `compiled: CompiledDocs`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `{ pages, assets, pipeline, stages, reli…` to `compiled`.
2. Stores as `{ imports, literal }`: Calls `emitPagesLiteral(pages, assets)`.
3. Stores as `groupMeta`: Calls `DOC_SOURCES.map((source) => ({ label: source.group, file: source.file }))`.
4. Returns result of: Calls `[ ...imports, `export const DOC_PAGES = ${literal};`, `const GROUP_META = ${JSON.string…`.

<details>
<summary>Details & Provenance (`plugin.ts:L458-L472`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/plugin.ts:458-472` (offsets `20183..20936`, hash `5afae3510ad9`)

</details>

### `buildDocsNavModule` (function)

- **Inputs:** `compiled: CompiledDocs`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `{ pages, pipeline, stages, relies }` to `compiled`.
2. Stores as `navOrder`: Calls `pages.map(({ path: pagePath, file, slug, label, sections }) => ({ path: pagePath, file,…`.
3. Stores as `groupMeta`: Calls `DOC_SOURCES.map((source) => ({ label: source.group, file: source.file }))`.
4. Returns result of: Calls `[ `export const DOC_NAV_ORDER = ${JSON.stringify(navOrder)};`, `const GROUP_META = ${JS…`.

<details>
<summary>Details & Provenance (`plugin.ts:L474-L487`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/plugin.ts:474-487` (offsets `20938..21769`, hash `9eea492f26e9`)

</details>

### `buildDocsFileModule` (function)

- **Inputs:** `file: DocFile`, `compiled: CompiledDocs`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `{ pages, assets }` to `compiled`.
2. Stores as `subset`: Calls `pages.filter((page) => page.file === file)`.
3. Stores as `{ imports, literal }`: Calls `emitPagesLiteral(subset, assets)`.
4. Returns result of: Calls `[...imports, `export const DOC_FILE_PAGES = ${literal};`, ""].join("\n")`.

<details>
<summary>Details & Provenance (`plugin.ts:L489-L494`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/plugin.ts:489-494` (offsets `21771..22097`, hash `d371351fbbbe`)

</details>

### `isDocFile` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `value === "README.md" || value === "SPEC.md"`.

<details>
<summary>Details & Provenance (`plugin.ts:L496-L497`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `apps/site/src/docs/plugin.ts:496-497` (offsets `22099..22201`, hash `0509309a20de`)

</details>

### `siteDocsPlugin` (exported function)

- **Inputs:** `watched?: Set<string>`
- **Contract (declared/inferred):** Returns `Plugin`

**Execution sequence:**
1. Sets `depsByModule` to `new Map<string, Set<string>>()`.
2. Sets `addedToWatcher` to `new Set<string>()`.
3. Sets `devServer` to `undefined`.
4. Sets `cachedDocs` to `undefined`.
5. Sets `trackInWatcher` to `(file: string) => { if (!devServer || addedToWatcher.has(file)) return; addedToWatc…`.
6. Sets `getCompiledDocs` to `(watch: (file: string) => void): CompiledDocs => { if (!cachedDocs) { const collect…`.
7. **Implements service methods:**
   **Method** `configureServer(server)`:
      1. Mutates state: devServer = server.
      2. **Loops (for-of)** over `const deps of depsByModule.values()`:
         1. **Loops (for-of)** over `const file of deps`:
            1. Calls `trackInWatcher(file)`.
      3. Sets `onRepoFileEvent` to `(changedFile: string) => { const resolved = path.resolve(changedFile); if (cachedDo…`.
      4. Calls `server.watcher.on("change", onRepoFileEvent)`.
      5. Calls `server.watcher.on("add", onRepoFileEvent)`.
      6. Calls `server.watcher.on("unlink", onRepoFileEvent)`.
      7. Calls `server.httpServer?.once("close", () => { server.watcher.off("change", onRepoFileEvent);…`.
   **Method** `resolveId(id)`:
      1. **If** `id === DOCS_ID`:
         1. Returns `RESOLVED_DOCS_ID`.
      2. **If** `id === DOCS_NAV_ID`:
         1. Returns `RESOLVED_DOCS_NAV_ID`.
      3. **If** `id === ORDER_QUINT_ID`:
         1. Returns `RESOLVED_ORDER_QUINT_ID`.
      4. **If** `id.startsWith(DOCS_FILE_PREFIX) && isDocFile(id.slice(DOCS_FILE_PREFIX.length))`:
         1. Returns ``\0${id}``.
      5. Returns `undefined`.
   **Method** `load(id)`:
      1. Sets `deps` to `new Set<string>()`.
      2. Sets `watch` to `(file: string) => { const resolved = path.resolve(file); deps.add(resolved); watche…`.
      3. Sets `code` to `undefined`.
      4. **If** `id === RESOLVED_DOCS_ID`:
         1. Mutates state: code = buildDocsModule(getCompiledDocs(watch)).
         **Otherwise:**
            1. **If** `id === RESOLVED_DOCS_NAV_ID`:
               1. Mutates state: code = buildDocsNavModule(getCompiledDocs(watch)).
               **Otherwise:**
                  1. **If** `id === RESOLVED_ORDER_QUINT_ID`:
                     1. Mutates state: code = buildOrderQuintModule(watch).
                     **Otherwise:**
                        1. **If** `id.startsWith(RESOLVED_DOCS_FILE_PREFIX)`:
                           1. Stores as `file`: Calls `id.slice(RESOLVED_DOCS_FILE_PREFIX.length)`.
                           2. **If** `isDocFile(file)`:
                              1. Mutates state: code = buildDocsFileModule(file, getCompiledDocs(watch)).
      5. **If** `code !== undefined`:
         1. Mutates state: Stores `id` → `deps` in `depsByModule`.
      6. Returns `code`.

<details>
<summary>Details & Provenance (`plugin.ts:L499-L586`, status: explained)</summary>

- Raw return type: `Plugin`
- Source span: `apps/site/src/docs/plugin.ts:499-586` (offsets `22203..25681`, hash `8968ac8279dc`)

</details>
