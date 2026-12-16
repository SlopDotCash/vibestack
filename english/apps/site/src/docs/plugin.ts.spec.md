# plugin.ts

*Source: [apps/site/src/docs/plugin.ts](../../../../../apps/site/src/docs/plugin.ts) · TypeScript · rev `20a6622926a8`*

## Types & Contracts

- **`DocFile`** *(type)* — "README.md" | "SPEC.md" · [plugin.ts:38](../../../../../apps/site/src/docs/plugin.ts#L38)
- **`DocSource`** *(interface)* — readonly `file: DocFile`, readonly `base: string`, readonly `group: string`, readonly `intro: string`, readonly `omit: readonly string[]` · [plugin.ts:40–46](../../../../../apps/site/src/docs/plugin.ts#L40-L46)
- **`CompiledDocs`** *(type)* — ReturnType<typeof compileDocs> · [plugin.ts:456](../../../../../apps/site/src/docs/plugin.ts#L456)

## Behavior

### `REPOSITORY`

Calls `path.resolve(import.meta.dirname, "../../../..")` (as `REPOSITORY`).

*Source: [plugin.ts:17](../../../../../apps/site/src/docs/plugin.ts#L17)*

### `decoded(text)`

*Takes `text` (`string`); returns `string`.*

Returns the result of `text.replace(/&(?:#(\d{1,7})|#[xX]([\da-fA-F]{1,6})|([A-Za-z][A-Za-z\d]{1,31}));/g, (en…`.

*Source: [plugin.ts:70–80](../../../../../apps/site/src/docs/plugin.ts#L70-L80)*

### `tokensOf(tokens)`

*Takes `tokens` (`readonly unknown[] | undefined`); returns `readonly MarkedToken[]`.*

Returns `tokens ?? []`.

*Source: [plugin.ts:82–83](../../../../../apps/site/src/docs/plugin.ts#L82-L83)*

### `lex(markdown)`

*Takes `markdown` (`string`); returns `readonly MarkedToken[]`.*

Returns the result of `tokensOf(Lexer.lex(markdown))`.

*Source: [plugin.ts:85](../../../../../apps/site/src/docs/plugin.ts#L85)*

### `inlines(tokens, resolve)`

*Takes `tokens` (`readonly MarkedToken[]`) and `resolve` (`Resolve`); returns `Inline[]`.*

Returns the result of `tokens.flatMap((token): Inline[] => { switch (token.type) { case "text": return token.t…`.

*Source: [plugin.ts:87–130](../../../../../apps/site/src/docs/plugin.ts#L87-L130)*

### `headingSlug(heading)`

*Takes `heading` (`Tokens.Heading`); returns `string`.*

Returns the result of `slugOf(plainText(inlines(tokensOf(heading.tokens), UNRESOLVED)))`.

*Source: [plugin.ts:137](../../../../../apps/site/src/docs/plugin.ts#L137)*

### `toBlocks(tokens, resolve)`

*Takes `tokens` (`readonly MarkedToken[]`) and `resolve` (`Resolve`); returns `Block[]`.*

Returns the result of `tokens.flatMap((token): Block[] => { switch (token.type) { case "heading": return [{ ki…`.

*Source: [plugin.ts:139–187](../../../../../apps/site/src/docs/plugin.ts#L139-L187)*

### `pngDimensions(file)`

*Takes `file` (`string`); returns `{ readonly width: number; readonly height: number; } | undefined`.*

Calls `readFileSync(file)` (as `bytes`), returns `undefined` if `bytes.byteLength` is below `24`, returns `undefined` if `bytes[0]` is not `0x89` or `bytes[1]` is not `0x50` or `bytes[2]` is not `0x4e` or `bytes[3]` is not `0x47`, and returns `{ width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }`.

*Source: [plugin.ts:189–194](../../../../../apps/site/src/docs/plugin.ts#L189-L194)*

### `isAbsolute(href)`

*Takes `href` (`string`); returns `boolean`.*

Returns the result of `/^[a-z][a-z0-9+.-]*:/i.test(href)`.

*Source: [plugin.ts:196](../../../../../apps/site/src/docs/plugin.ts#L196)*

### `missing(what)`

*Takes `what` (`string`); returns `never`.*

Throws `Error`.

*Source: [plugin.ts:198–200](../../../../../apps/site/src/docs/plugin.ts#L198-L200)*

### `excerptLines(source, file, from, to)`

*Takes `source` (`string`), `file` (`string`), `from` (`string`), and `to` (`string`); returns `string`.*

- Calls `source.split("\n")` (as `all`).
- Finds the index in `all` ((line) => line.includes(from)) (as `start`).
- Finds the index in `all` ((line, index) => index >= start && line.includes(to)) (as `end`).
- If `start` is `-1` or `end` is `-1`, calls `missing(`${file} from "${from}" to "${to}"`)`.
- Calls `all.slice(start, end + 1)` (as `picked`).
- Calls `Math.min(...picked.filter((line) => line.trim()).map((line) => /^ */.exec(line)?.[0].le…` (as `indent`).
- Returns the result of `picked.map((line) => line.slice(indent)).join("\n")`.

*Source: [plugin.ts:202–210](../../../../../apps/site/src/docs/plugin.ts#L202-L210)*

### `chainOf(source)`

*Takes `source` (`string`); returns `{ nodes: string[][]; links: string[]; }`.*

- Calls `source.trim().split("\n").map((line) => line.trim())` (as `[kind, ...lines]`).
- If `kind` is not "flowchart LR", calls `missing(`a left-to-right flowchart, not "${kind}"`)`.
- Sets `order` to `[]`.
- Sets `labels` to `new Map<string, string>()`.
- Calls `lines.map((line) => { const [, from = "", fromLabel, link = "", to = "", toLabel] = CHA…` (as `links`).
- Returns `{ nodes: order.map((id) => (labels.get(id) ?? id).split("<br/>")), links }`.

*Source: [plugin.ts:214–229](../../../../../apps/site/src/docs/plugin.ts#L214-L229)*

### `buildOrderQuintModule(watch)`

*Takes `watch` (`(file: string) => void`); returns `string`.*

- Sets `rel` to ``${ORDER}/spec/index.md``.
- Calls `path.join(REPOSITORY, rel)` (as `abs`).
- Calls `watch(abs)`.
- Calls `readFileSync(abs, "utf8").split("\n")` (as `orderLines`).
- Sets `headingDepth` to `(line: string) => /^(#{1,6}) /.exec(line)?.[1].length ?? 0`.
- Sets `sectionOf` to `(depth: number, heading: string, within: readonly [number, number] = [0, orderLines…`.
- **For each `title` in `Object.values(ORDER_STORIES)`:**
  - Calls `sectionOf(2, title)`.
- Sets `rules` to `{}`.
- **For each `[id, storyId, heading]` in `ORDER_RULES`:**
  - Sets `storyTitle` to `ORDER_STORIES[storyId]`.
  - Throws `Error` (``Unknown story "${storyId}"``) if `storyTitle` is missing or false.
  - Calls `sectionOf(3, heading, sectionOf(2, storyTitle))` (as `[from, to]`).
  - Calls `orderLines.indexOf("```quint", from)` (as `open`).
  - Calls `orderLines.indexOf("```", open + 1)` (as `close`).
  - Throws `Error` (``${rel} has no Quint under "${heading}"``) if `open` is `-1` or `close` is `-1` or `close` is at least `to`.
  - Calls `orderLines.slice(open + 1, close).join("\n")` (as `quint`).
  - Sets `kind` to `"always"` when `quint` starts with `"pure def always"`, otherwise `quint.startsWith("pure def sometim…`.
  - Updates `rules[id] = { kind, quint }`.
- Returns ``export const ORDER_QUINT_RULES = ${JSON.stringify(rules)};\n``.

*Source: [plugin.ts:231–257](../../../../../apps/site/src/docs/plugin.ts#L231-L257)*

### `emitPagesLiteral(pages, assets)`

*Takes `pages` (`readonly unknown[]`) and `assets` (`ReadonlyMap<string, string>`); returns `{ readonly imports: readonly string[]; readonly literal: string; }`.*

- Sets `imports` to `[]`.
- Calls `JSON.stringify(pages)` (as `literal`).
- Sets `assetIndex` to `0`.
- **For each `[abs, placeholder]` in `assets`:**
  - Calls `JSON.stringify(placeholder)` (as `quoted`).
  - If `!literal.includes(quoted)`, skips to the next iteration.
  - Sets `ident` to ``__asset_${String(assetIndex++)}``.
  - Appends ``import ${ident} from ${JSON.stringify(`${abs}?url`)};`` to `imports`.
  - Updates `literal = literal.replaceAll(quoted, ident)`.
- Returns `{ imports, literal }`.

*Source: [plugin.ts:259–271](../../../../../apps/site/src/docs/plugin.ts#L259-L271)*

### `compileDocs(watch)`

*Takes `watch` (`(file: string) => void`); returns `{ pages: { path: string; file: DocFile; slug: string; label: string; title: readonly Inline[]; blocks: Block[]; sections: { slug: any; label: string; }[]; }[]; assets: Map<string,…`.*

- Sets `readRepo` to `(rel: string): string => { const abs = path.join(REPOSITORY, rel); watch(abs); retu…`.
- Sets `assets` to `new Map<string, string>()`.
- Sets `allowedAssetRoot` to ``${path.join(REPOSITORY, ".github", "assets")}${path.sep}``.
- Sets `assetToken` to `(rel: string): { readonly src: string; readonly width?: number; readonly height?: n…`.
- Reads `interface Draft { readonly source: DocSource; readonly slug: string; readonly path: str…`.
- Calls `DOC_SOURCES.flatMap((source) => { const sections: MarkedToken[][] = [[]]; for (const to…` (as `drafts`).
- Sets `anchors` to `new Map<string, string>()`.
- **For each `draft` in `drafts`:**
  - If `draft.source.omit.includes(draft.slug)`, skips to the next iteration.
  - If `draft.slug` is missing or false, saves `draft.source.file` in `anchors`.
  - **For each `token` in `draft.tokens`:**
    - If `token.type` is not "heading", skips to the next iteration.
    - Calls `headingSlug(token)` (as `slug`).
    - Sets `key` to ``${draft.source.file}#${slug}``.
    - If `anchors` does not contain `key`, updates `Stores `key` → `slug === draft.slug ? draft.path : `${draft.pat…` in `anchors``.
- Calls `DOC_SOURCES.flatMap((source) => source.omit.filter((slug) => !drafts.some((draft) => dr…` (as `unknown`).
- Throws `Error` if `unknown` is non-empty.
- Calls `drafts.filter((draft) => !draft.source.omit.includes(draft.slug))` (as `kept`).
- Calls `kept.filter((draft, index) => kept.findIndex((other) => other.path === draft.path) !== …` (as `taken`).
- Throws `Error` if `taken` is non-empty.
- Sets `resolverFor` to `(file: DocFile): Resolve => ({ link(href) { if (isAbsolute(href)) return { href, ex…`.
- Calls `kept.map((draft) => { const all = toBlocks(draft.tokens, resolverFor(draft.source.file)…` (as `pages`).
- Calls `readRepo(`${ORDER}/spec/index.md`)` (as `orderSpec`).
- Calls `readRepo(`${ORDER}/spec/lock.json`)` (as `orderLock`).
- Calls `readRepo(`${ORDER}/src/app.vibe`)` (as `orderShell`).
- Calls `readRepo(`${ORDER}/test/app.test.vibe`)` (as `orderJourney`).
- Calls `lex(orderSpec)` (as `specTokens`).
- Sets `afterHeading` to `(heading: string, take: (token: MarkedToken) => boolean): readonly [MarkedToken, Ma…`.
- Sets `markdownOf` to `(tokens: readonly MarkedToken[]) => tokens.map((token) => token.raw.trimEnd()).join…`.
- Sets `STORY` to `"Story: Check out"`.
- Sets `RULE` to `"A payment never exceeds the balance"`.
- Calls `afterHeading(STORY, (token) => token.type === "blockquote")` (as `[storyHeading, storyQuote]`).
- Calls `afterHeading(RULE, (token) => token.type === "paragraph")` (as `[ruleHeading, ruleProse]`).
- Calls `afterHeading(RULE, (token) => token.type === "code")` (as `[, ruleQuint]`).
- Sets `pipeline` to `[ { id: "story", label: "Story", caption: "A story says what a person wants from th…`.
- Finds the matching item in `pages` ((page) => page.file === "SPEC.md" && page.slug === slugOf("…) (as `stagesPage`).
- Finds the matching item in `stagesPage?.blocks` ((block) => block.kind === "table") (as `stagesTable`).
- If `stagesTable?.kind` is not "table", calls `missing(`SPEC.md, "Stages of \`pnpm check\`"`)`.
- Calls `stagesTable.rows.map(([stage = [], checks = [], skipped = []]) => ({ stage, checks, ski…` (as `stages`).
- Calls `pages.filter((page) => page.file === "SPEC.md").flatMap((page) => page.blocks)` (as `specBlocks`).
- Finds the index in `specBlocks` ((block) => block.kind === "heading" && block.slug === "revi…) (as `reviewAt`).
- Finds the matching item in `specBlocks.slice(reviewAt + 1)` ((block) => block.kind === "heading" || (block.kind === "cod…) (as `mermaidBlock`).
- Sets `reliesSource` to `mermaidBlock.text` when `reviewAt` is not `-1` and `mermaidBlock?.kind` is "code", otherwise `missing("the…`.
- Calls `chainOf(reliesSource)` (as `relies`).
- Returns `{ pages, assets, pipeline, stages, relies }`.

*Source: [plugin.ts:273–454](../../../../../apps/site/src/docs/plugin.ts#L273-L454)*

### `buildDocsModule(compiled)`

*Takes `compiled` (`CompiledDocs`); returns `string`.*

Sets `{ pages, assets, pipeline, stages, reli…` to `compiled`, calls `emitPagesLiteral(pages, assets)` (as `{ imports, literal }`), calls `DOC_SOURCES.map((source) => ({ label: source.group, file: source.file }))` (as `groupMeta`), and returns the result of `[ ...imports, `export const DOC_PAGES = ${literal};`, `const GROUP_META = ${JSON.string…`.

*Source: [plugin.ts:458–472](../../../../../apps/site/src/docs/plugin.ts#L458-L472)*

### `buildDocsNavModule(compiled)`

*Takes `compiled` (`CompiledDocs`); returns `string`.*

Sets `{ pages, pipeline, stages, relies }` to `compiled`, calls `pages.map(({ path: pagePath, file, slug, label, sections }) => ({ path: pagePath, file,…` (as `navOrder`), calls `DOC_SOURCES.map((source) => ({ label: source.group, file: source.file }))` (as `groupMeta`), and returns the result of `[ `export const DOC_NAV_ORDER = ${JSON.stringify(navOrder)};`, `const GROUP_META = ${JS…`.

*Source: [plugin.ts:474–487](../../../../../apps/site/src/docs/plugin.ts#L474-L487)*

### `buildDocsFileModule(file, compiled)`

*Takes `file` (`DocFile`) and `compiled` (`CompiledDocs`); returns `string`.*

Sets `{ pages, assets }` to `compiled`, calls `pages.filter((page) => page.file === file)` (as `subset`), calls `emitPagesLiteral(subset, assets)` (as `{ imports, literal }`), and returns the result of `[...imports, `export const DOC_FILE_PAGES = ${literal};`, ""].join("\n")`.

*Source: [plugin.ts:489–494](../../../../../apps/site/src/docs/plugin.ts#L489-L494)*

### `isDocFile(value)`

*Takes `value` (`string`); returns `boolean`.*

Returns `value === "README.md" || value === "SPEC.md"`.

*Source: [plugin.ts:496–497](../../../../../apps/site/src/docs/plugin.ts#L496-L497)*

### `siteDocsPlugin(watched?)`

*Takes optional `watched` (`Set<string>`); returns `Plugin`.*

- Sets `depsByModule` to `new Map<string, Set<string>>()`.
- Sets `addedToWatcher` to `new Set<string>()`.
- Sets `devServer` to `undefined`.
- Sets `cachedDocs` to `undefined`.
- Sets `trackInWatcher` to `(file: string) => { if (!devServer || addedToWatcher.has(file)) return; addedToWatc…`.
- Sets `getCompiledDocs` to `(watch: (file: string) => void): CompiledDocs => { if (!cachedDocs) { const collect…`.
- **`configureServer(server)`:**
  - Updates `devServer = server`.
  - **For each `deps` in `depsByModule.values()`:**
    - **For each `file` in `deps`:**
      - Calls `trackInWatcher(file)`.
  - Sets `onRepoFileEvent` to `(changedFile: string) => { const resolved = path.resolve(changedFile); if (cachedDo…`.
  - Calls `server.watcher.on("change", onRepoFileEvent)`.
  - Calls `server.watcher.on("add", onRepoFileEvent)`.
  - Calls `server.watcher.on("unlink", onRepoFileEvent)`.
  - Calls `server.httpServer?.once("close", () => { server.watcher.off("change", onRepoFileEvent);…`.
- **`resolveId(id)`:**
  - Returns `RESOLVED_DOCS_ID` if `id` is `DOCS_ID`.
  - Returns `RESOLVED_DOCS_NAV_ID` if `id` is `DOCS_NAV_ID`.
  - Returns `RESOLVED_ORDER_QUINT_ID` if `id` is `ORDER_QUINT_ID`.
  - Returns ``\0${id}`` if `id` starts with `DOCS_FILE_PREFIX` and `isDocFile(id.slice(DOCS_FILE_PREFIX.length))`.
  - Returns `undefined`.
- **`load(id)`:**
  - Sets `deps` to `new Set<string>()`.
  - Sets `watch` to `(file: string) => { const resolved = path.resolve(file); deps.add(resolved); watche…`.
  - Sets `code` to `undefined`.
  - **If** `id` is `RESOLVED_DOCS_ID`:
    - Updates `code = buildDocsModule(getCompiledDocs(watch))`.
  - **Otherwise:**
    - **If** `id` is `RESOLVED_DOCS_NAV_ID`:
      - Updates `code = buildDocsNavModule(getCompiledDocs(watch))`.
    - **Otherwise:**
      - **If** `id` is `RESOLVED_ORDER_QUINT_ID`:
        - Updates `code = buildOrderQuintModule(watch)`.
      - **Otherwise:**
        - **If** `id` starts with `RESOLVED_DOCS_FILE_PREFIX`:
          - Calls `id.slice(RESOLVED_DOCS_FILE_PREFIX.length)` (as `file`).
          - If `isDocFile(file)`, updates `code = buildDocsFileModule(file, getCompiledDocs(watch))`.
  - If `code` is present, saves `id` in `depsByModule`.
  - Returns `code`.

*Source: [plugin.ts:499–586](../../../../../apps/site/src/docs/plugin.ts#L499-L586)*
