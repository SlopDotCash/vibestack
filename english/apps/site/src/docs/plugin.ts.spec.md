# plugin.ts

*Source: [apps/site/src/docs/plugin.ts](../../../../../apps/site/src/docs/plugin.ts) · TypeScript · rev `20a6622926a8`*

## Types & Contracts

- **`DocFile`** *(type)* — "README.md" | "SPEC.md" · [plugin.ts:38](../../../../../apps/site/src/docs/plugin.ts#L38)
- **`DocSource`** *(interface)* — readonly `file: DocFile`, readonly `base: string`, readonly `group: string`, readonly `intro: string`, readonly `omit: readonly string[]` · [plugin.ts:40–46](../../../../../apps/site/src/docs/plugin.ts#L40-L46)
- **`CompiledDocs`** *(type)* — ReturnType<typeof compileDocs> · [plugin.ts:456](../../../../../apps/site/src/docs/plugin.ts#L456)

## Behavior

### `REPOSITORY`

Calls `path.resolve(import.meta.dirname, "../../../..")`.

*Source: [plugin.ts:17](../../../../../apps/site/src/docs/plugin.ts#L17)*

### `decoded(text)`

*Takes `text` (`string`); returns `string`.*

Delegates to `text.replace(/&(?:#(\d{1,7})|#[xX]([\da-fA-F]{1,6})|([A-Za-z][A-Za-z\d]{1,31}));/g, (en…`.

*Source: [plugin.ts:70–80](../../../../../apps/site/src/docs/plugin.ts#L70-L80)*

### `tokensOf(tokens)`

*Takes `tokens` (`readonly unknown[] | undefined`); returns `readonly MarkedToken[]`.*

Returns `tokens ?? []`.

*Source: [plugin.ts:82–83](../../../../../apps/site/src/docs/plugin.ts#L82-L83)*

### `lex(markdown)`

*Takes `markdown` (`string`); returns `readonly MarkedToken[]`.*

Delegates to `tokensOf(Lexer.lex(markdown))`.

*Source: [plugin.ts:85](../../../../../apps/site/src/docs/plugin.ts#L85)*

### `inlines(tokens, resolve)`

*Takes `tokens` (`readonly MarkedToken[]`) and `resolve` (`Resolve`); returns `Inline[]`.*

Delegates to `tokens.flatMap((token): Inline[] => { switch (token.type) { case "text": return token.t…`.

*Source: [plugin.ts:87–130](../../../../../apps/site/src/docs/plugin.ts#L87-L130)*

### `headingSlug(heading)`

*Takes `heading` (`Tokens.Heading`); returns `string`.*

Delegates to `slugOf(plainText(inlines(tokensOf(heading.tokens), UNRESOLVED)))`.

*Source: [plugin.ts:137](../../../../../apps/site/src/docs/plugin.ts#L137)*

### `toBlocks(tokens, resolve)`

*Takes `tokens` (`readonly MarkedToken[]`) and `resolve` (`Resolve`); returns `Block[]`.*

Delegates to `tokens.flatMap((token): Block[] => { switch (token.type) { case "heading": return [{ ki…`.

*Source: [plugin.ts:139–187](../../../../../apps/site/src/docs/plugin.ts#L139-L187)*

### `pngDimensions(file)`

*Takes `file` (`string`); returns `{ readonly width: number; readonly height: number; } | undefined`.*

Calls `readFileSync(file)`, returns nothing (`undefined`) if the bytes' byte length is below 24, and returns nothing (`undefined`) when the first item in the bytes is not `0x89` or `bytes[1]` is not `0x50` or `bytes[2]` is not `0x4e` or `bytes[3]` is not `0x47`, otherwise returns `{ width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }`.

*Source: [plugin.ts:189–194](../../../../../apps/site/src/docs/plugin.ts#L189-L194)*

### `isAbsolute(href)`

*Takes `href` (`string`); returns `boolean`.*

Delegates to `/^[a-z][a-z0-9+.-]*:/i.test(href)`.

*Source: [plugin.ts:196](../../../../../apps/site/src/docs/plugin.ts#L196)*

### `missing(what)`

*Takes `what` (`string`); returns `never`.*

Throws an error (`The docs figure lost its excerpt: ${what}`).

*Source: [plugin.ts:198–200](../../../../../apps/site/src/docs/plugin.ts#L198-L200)*

### `excerptLines(source, file, from, to)`

*Takes `source` (`string`), `file` (`string`), `from` (`string`), and `to` (`string`); returns `string`.*

- Calls `source.split("\n")`.
- Finds the position in the all where `line.includes(from)`.
- Finds the position in the all `(line, index) => index >= start && line.includes(to)`.
- If the start is -1 or the end is -1, calls `missing(`${file} from "${from}" to "${to}"`)`.
- Calls `all.slice(start, end + 1)`.
- Calls `Math.min(...picked.filter((line) => line.trim()).map((line) => /^ */.exec(line)?.[0].le…`.
- Delegates to `picked.map((line) => line.slice(indent)).join("\n")`.

*Source: [plugin.ts:202–210](../../../../../apps/site/src/docs/plugin.ts#L202-L210)*

### `chainOf(source)`

*Takes `source` (`string`); returns `{ nodes: string[][]; links: string[]; }`.*

- Calls `source.trim().split("\n").map((line) => line.trim())`.
- If the kind is not "flowchart LR", calls `missing(`a left-to-right flowchart, not "${kind}"`)`.
- Sets the order to an empty list.
- Sets the labels to whether `new Map<string, string>()`.
- Calls `lines.map((line) => { const [, from = "", fromLabel, link = "", to = "", toLabel] = CHA…`.
- Returns `{ nodes: order.map((id) => (labels.get(id) ?? id).split("<br/>")), links }`.

*Source: [plugin.ts:214–229](../../../../../apps/site/src/docs/plugin.ts#L214-L229)*

### `buildOrderQuintModule(watch)`

*Takes `watch` (`(file: string) => void`); returns `string`.*

- Sets the direction to ``${ORDER}/spec/index.md``.
- Calls `path.join(REPOSITORY, rel)`.
- Calls `watch(abs)`.
- Calls `readFileSync(abs, "utf8").split("\n")`.
- Sets the heading depth to `(line: string) => /^(#{1,6}) /.exec(line)?.[1].length ?? 0`.
- Sets the section of to `(depth: number, heading: string, within: readonly [number, number] = [0, orderLines…`.
- Walks through each title in `Object.values(ORDER_STORIES)`:
  - Calls `sectionOf(2, title)`.
- Sets the rules to an empty object.
- For each `[id, storyId, heading]` in `ORDER_RULES`:
  - Sets the story title to the entry for the story ID in ORDER_STORIES.
  - Throws an error (`Unknown story "${storyId}"`) if the story title is missing.
  - Calls `sectionOf(3, heading, sectionOf(2, storyTitle))`.
  - Calls `orderLines.indexOf("```quint", from)`.
  - Calls `orderLines.indexOf("```", open + 1)`.
  - Throws an error (`${rel} has no Quint under "${heading}"`) if the open is -1 or the close is -1 or the close is at least the to.
  - Calls `orderLines.slice(open + 1, close).join("\n")`.
  - Sets the kind to "always" when the quint starts with "pure def always", otherwise `quint.startsWith("pure def sometim…`.
  - Updates `rules[id] = { kind, quint }`.
- Returns ``export const ORDER_QUINT_RULES = ${JSON.stringify(rules)};\n``.

*Source: [plugin.ts:231–257](../../../../../apps/site/src/docs/plugin.ts#L231-L257)*

### `emitPagesLiteral(pages, assets)`

*Takes `pages` (`readonly unknown[]`) and `assets` (`ReadonlyMap<string, string>`); returns `{ readonly imports: readonly string[]; readonly literal: string; }`.*

- Sets the imports to an empty list.
- Calls `JSON.stringify(pages)`.
- Sets the asset index to 0.
- For each `[abs, placeholder]` in `assets`:
  - Calls `JSON.stringify(placeholder)`.
  - When `literal.includes(quoted)`:
    - Sets the ident to ``__asset_${String(assetIndex++)}``.
    - Appends ``import ${ident} from ${JSON.stringify(`${abs}?url`)};`` to the imports.
    - Updates the literal to `literal.replaceAll(quoted, ident)`.
- Returns `imports` and `literal`.

*Source: [plugin.ts:259–271](../../../../../apps/site/src/docs/plugin.ts#L259-L271)*

### `compileDocs(watch)`

*Takes `watch` (`(file: string) => void`); returns `{ pages: { path: string; file: DocFile; slug: string; label: string; title: readonly Inline[]; blocks: Block[]; sections: { slug: any; label: string; }[]; }[]; assets: Map<string,…`.*

- Sets the read repository to `(rel: string): string => { const abs = path.join(REPOSITORY, rel); watch(abs); retu…`.
- Sets the assets to whether `new Map<string, string>()`.
- Sets the allowed asset root to ``${path.join(REPOSITORY, ".github", "assets")}${path.sep}``.
- Sets the asset token to `(rel: string): { readonly src: string; readonly width?: number; readonly height?: n…`.
- Reads `interface Draft { readonly source: DocSource; readonly slug: string; readonly path: str…`.
- Calls `DOC_SOURCES.flatMap((source) => { const sections: MarkedToken[][] = [[]]; for (const to…`.
- Sets the anchors to whether `new Map<string, string>()`.
- Walks through each draft in the drafts:
  - When `!(draft.source.omit.includes(draft.slug))`:
    - If its slug is missing, saves its source file in the anchors.
    - Walks through each token in its tokens:
      - When it is a heading:
        - Calls `headingSlug(token)`.
        - Sets the key to ``${draft.source.file}#${slug}``.
        - If the anchors does not contain the key, updates `Stores `key` → `slug === draft.slug ? draft.path : `${draft.pat…` in `anchors``.
- Calls `DOC_SOURCES.flatMap((source) => source.omit.filter((slug) => !drafts.some((draft) => dr…`.
- Throws an error if the unknown is non-empty.
- Calls `drafts.filter((draft) => !draft.source.omit.includes(draft.slug))`.
- Calls `kept.filter((draft, index) => kept.findIndex((other) => other.path === draft.path) !== …`.
- Throws an error if the taken is non-empty.
- Sets the resolver for to `(file: DocFile): Resolve => ({ link(href) { if (isAbsolute(href)) return { href, ex…`.
- Calls `kept.map((draft) => { const all = toBlocks(draft.tokens, resolverFor(draft.source.file)…`.
- Calls `readRepo(`${ORDER}/spec/index.md`)`.
- Calls `readRepo(`${ORDER}/spec/lock.json`)`.
- Calls `readRepo(`${ORDER}/src/app.vibe`)`.
- Calls `readRepo(`${ORDER}/test/app.test.vibe`)`.
- Calls `lex(orderSpec)`.
- Sets the after heading to `(heading: string, take: (token: MarkedToken) => boolean): readonly [MarkedToken, Ma…`.
- Sets the markdown of to `(tokens: readonly MarkedToken[]) => tokens.map((token) => token.raw.trimEnd()).join…`.
- Sets the story (`STORY`) to "Story: Check out".
- Sets the rule (`RULE`) to "A payment never exceeds the balance".
- Calls `afterHeading(STORY, (token) => token.type === "blockquote")`.
- Calls `afterHeading(RULE, (token) => token.type === "paragraph")`.
- Calls `afterHeading(RULE, (token) => token.type === "code")`.
- Sets the pipeline to `[ { id: "story", label: "Story", caption: "A story says what a person wants from th…`.
- Finds the entry in the pages whose file matches `"SPEC.md" && page.slug === slugOf("…`.
- Finds the entry in the stages page's blocks whose kind matches "table".
- If the stages table's kind is not "table", calls `missing(`SPEC.md, "Stages of \`pnpm check\`"`)`.
- Calls `stagesTable.rows.map(([stage = [], checks = [], skipped = []]) => ({ stage, checks, ski…`.
- Calls `pages.filter((page) => page.file === "SPEC.md").flatMap((page) => page.blocks)`.
- Finds the position in the spec blocks whose kind matches `"heading" && block.slug === "revi…`.
- Finds the entry in `specBlocks.slice(reviewAt + 1)` whose kind matches `"heading" || (block.kind === "cod…`.
- Sets the relies source to the mermaid block's text when the review at is not -1 and the mermaid block's kind is "code", otherwise `missing("the…`.
- Calls `chainOf(reliesSource)`.
- Returns `pages`, `assets`, `pipeline`, `stages`, and `relies`.

*Source: [plugin.ts:273–454](../../../../../apps/site/src/docs/plugin.ts#L273-L454)*

### `buildDocsModule(compiled)`

*Takes `compiled` (`CompiledDocs`); returns `string`.*

Sets `{ pages, assets, pipeline, stages, reli…` to the compiled, calls `emitPagesLiteral(pages, assets)`, calls `DOC_SOURCES.map((source) => ({ label: source.group, file: source.file }))`, and delegates to `[ ...imports, `export const DOC_PAGES = ${literal};`, `const GROUP_META = ${JSON.string…`.

*Source: [plugin.ts:458–472](../../../../../apps/site/src/docs/plugin.ts#L458-L472)*

### `buildDocsNavModule(compiled)`

*Takes `compiled` (`CompiledDocs`); returns `string`.*

Sets `{ pages, pipeline, stages, relies }` to the compiled, calls `pages.map(({ path: pagePath, file, slug, label, sections }) => ({ path: pagePath, file,…`, calls `DOC_SOURCES.map((source) => ({ label: source.group, file: source.file }))`, and delegates to `[ `export const DOC_NAV_ORDER = ${JSON.stringify(navOrder)};`, `const GROUP_META = ${JS…`.

*Source: [plugin.ts:474–487](../../../../../apps/site/src/docs/plugin.ts#L474-L487)*

### `buildDocsFileModule(file, compiled)`

*Takes `file` (`DocFile`) and `compiled` (`CompiledDocs`); returns `string`.*

Sets `{ pages, assets }` to the compiled, calls `pages.filter((page) => page.file === file)`, calls `emitPagesLiteral(subset, assets)`, and delegates to `[...imports, `export const DOC_FILE_PAGES = ${literal};`, ""].join("\n")`.

*Source: [plugin.ts:489–494](../../../../../apps/site/src/docs/plugin.ts#L489-L494)*

### `isDocFile(value)`

*Takes `value` (`string`); returns `boolean`.*

Returns value === "README.md" || value === "SPEC.md.

*Source: [plugin.ts:496–497](../../../../../apps/site/src/docs/plugin.ts#L496-L497)*

### `siteDocsPlugin(watched?)`

*Takes optional `watched` (`Set<string>`); returns `Plugin`.*

- Sets the deps by module to whether `new Map<string, Set<string>>()`.
- Sets the added to watcher to whether `new Set<string>()`.
- Sets the dev server to nothing (`undefined`).
- Sets the cached docs to nothing (`undefined`).
- Sets the track in watcher to `(file: string) => { if (!devServer || addedToWatcher.has(file)) return; addedToWatc…`.
- Sets the get compiled docs to `(watch: (file: string) => void): CompiledDocs => { if (!cachedDocs) { const collect…`.
- **`configureServer(server)`:**
  - Updates the dev server to the server.
  - Walks through each deps in `depsByModule.values()`:
    - Walks through each file in the deps:
      - Calls `trackInWatcher(file)`.
  - Sets the on repository file event to `(changedFile: string) => { const resolved = path.resolve(changedFile); if (cachedDo…`.
  - Calls `server.watcher.on("change", onRepoFileEvent)`.
  - Calls `server.watcher.on("add", onRepoFileEvent)`.
  - Calls `server.watcher.on("unlink", onRepoFileEvent)`.
  - Calls `server.httpServer?.once("close", () => { server.watcher.off("change", onRepoFileEvent);…`.
- **`resolveId(id)`:**
  - Returns the resolved docs ID (`RESOLVED_DOCS_ID`) if the ID is the docs ID (`DOCS_ID`).
  - Returns the resolved docs navigation ID (`RESOLVED_DOCS_NAV_ID`) if the ID is the docs navigation ID (`DOCS_NAV_ID`).
  - Returns the resolved order quint ID (`RESOLVED_ORDER_QUINT_ID`) if the ID is the order quint ID (`ORDER_QUINT_ID`).
  - Returns ``\0${id}`` when the ID starts with DOCS_FILE_PREFIX and `isDocFile(id.slice(DOCS_FILE_PREFIX.length))`, otherwise returns nothing (`undefined`).
- **`load(id)`:**
  - Sets the deps to whether `new Set<string>()`.
  - Sets the watch to `(file: string) => { const resolved = path.resolve(file); deps.add(resolved); watche…`.
  - Sets the code to nothing (`undefined`).
  - When the ID is the resolved docs ID (`RESOLVED_DOCS_ID`):
    - Updates the code to `buildDocsModule(getCompiledDocs(watch))`.
  - Otherwise:
    - When the ID is the resolved docs navigation ID (`RESOLVED_DOCS_NAV_ID`):
      - Updates the code to `buildDocsNavModule(getCompiledDocs(watch))`.
    - Otherwise:
      - When the ID is the resolved order quint ID (`RESOLVED_ORDER_QUINT_ID`):
        - Updates the code to `buildOrderQuintModule(watch)`.
      - Otherwise:
        - When the ID starts with RESOLVED_DOCS_FILE_PREFIX:
          - Calls `id.slice(RESOLVED_DOCS_FILE_PREFIX.length)`.
          - If `isDocFile(file)`, updates the code to `buildDocsFileModule(file, getCompiledDocs(watch))`.
  - If the code is present, saves the ID in the deps by module.
  - Returns the code.

*Source: [plugin.ts:499–586](../../../../../apps/site/src/docs/plugin.ts#L499-L586)*
