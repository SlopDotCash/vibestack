# plugin.ts

*Source: [apps/site/src/docs/plugin.ts](../../../../../apps/site/src/docs/plugin.ts) · TypeScript · rev `20a6622926a8`*

## Overview

```mermaid
flowchart LR
    lex["lex"]
    tokensOf["tokensOf"]
    headingSlug["headingSlug"]
    inlines["inlines"]
    UNRESOLVED["UNRESOLVED"]
    excerptLines["excerptLines"]
    missing["missing"]
    chainOf["chainOf"]
    buildOrderQuintModule["buildOrderQuintModule"]
    REPOSITORY["REPOSITORY"]
    compileDocs["compileDocs"]
    pngDimensions["pngDimensions"]
    DOC_SOURCES["DOC_SOURCES"]
    toBlocks["toBlocks"]
    buildDocsModule["buildDocsModule"]
    emitPagesLiteral["emitPagesLiteral"]
    buildDocsNavModule["buildDocsNavModule"]
    buildDocsFileModule["buildDocsFileModule"]
    siteDocsPlugin["siteDocsPlugin"]
    lex --> tokensOf
    headingSlug --> tokensOf
    headingSlug --> inlines
    headingSlug --> UNRESOLVED
    excerptLines --> missing
    chainOf --> missing
    buildOrderQuintModule --> REPOSITORY
    compileDocs --> REPOSITORY
    compileDocs --> pngDimensions
    compileDocs --> DOC_SOURCES
    compileDocs --> headingSlug
    compileDocs --> toBlocks
    compileDocs --> lex
    compileDocs --> missing
    compileDocs --> chainOf
    buildDocsModule --> emitPagesLiteral
    buildDocsModule --> DOC_SOURCES
    buildDocsNavModule --> DOC_SOURCES
    buildDocsFileModule --> emitPagesLiteral
    siteDocsPlugin --> compileDocs
    siteDocsPlugin --> buildDocsModule
    siteDocsPlugin --> buildDocsNavModule
    siteDocsPlugin --> buildOrderQuintModule
    siteDocsPlugin --> buildDocsFileModule
```

## Data Shapes & Contracts

### `DocSource` *(Data Shape)* · [plugin.ts:40–46](../../../../../apps/site/src/docs/plugin.ts#L40-L46)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | `DocFile` | required, read-only |
| **base** | text | required, read-only |
| **group** | text | required, read-only |
| **intro** | text | required, read-only |
| **omit** | list of text | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`DocFile`** | type | "README.md" or "SPEC.md" | [plugin.ts:38](../../../../../apps/site/src/docs/plugin.ts#L38) |
| **`CompiledDocs`** | type | `ReturnType<typeof compileDocs>` | [plugin.ts:456](../../../../../apps/site/src/docs/plugin.ts#L456) |

## Behavior

### `REPOSITORY`

Resolves path from `import.meta.dirname` / `"../../../.."`.

*Source: [plugin.ts:17](../../../../../apps/site/src/docs/plugin.ts#L17)*

### `NAMED_ENTITIES`

| Key | Value |
| :--- | :--- |
| `amp` | "&" |
| `lt` | "<" |
| `gt` | ">" |
| `quot` | '"' |
| `apos` | "'" |
| `nbsp` | "\u00a0" |
| `copy` | "©" |
| `mdash` | "—" |
| `ndash` | "–" |
| `hellip` | "…" |
| `larr` | "←" |
| `rarr` | "→" |
| `times` | "×" |
| `middot` | "·" |

*Source: [plugin.ts:21–36](../../../../../apps/site/src/docs/plugin.ts#L21-L36)*

### `DOC_SOURCES`

| file | base | group | intro | omit |
| :--- | :--- | :--- | :--- | :--- |
| "README.md" | "/docs" | "Guide" | "What it is" | ["repository", "contributing", "license"] |
| "SPEC.md" | "/docs/spec" | "Spec format" | "Overview" | [] |

*Source: [plugin.ts:48–51](../../../../../apps/site/src/docs/plugin.ts#L48-L51)*

### `ORDER_STORIES`

| Key | Value |
| :--- | :--- |
| `fill-draft` | "Story: Fill a draft" |
| `checkout` | "Story: Check out" |
| `hold-order` | "Story: Put an order on hold" |

*Source: [plugin.ts:53–57](../../../../../apps/site/src/docs/plugin.ts#L53-L57)*

### `decoded(text)`

*Takes `text` (text); returns text.*

Delegates to `text.replace(/&(?:#(\d{1,7})|#[xX]([\da-fA-F]{1,6})|([A-Za-z][A-Za-z\d]{1,31}));/g, (en…`.

*Source: [plugin.ts:70–80](../../../../../apps/site/src/docs/plugin.ts#L70-L80)*

### `tokensOf(tokens)`

*Takes `tokens` (optional list of any value); returns list of `MarkedToken`.*

Returns the tokens (falling back to an empty list).

*Source: [plugin.ts:82–83](../../../../../apps/site/src/docs/plugin.ts#L82-L83)*

### `lex(markdown)`

*Takes `markdown` (text); returns list of `MarkedToken`.*

Delegates to `tokensOf(Lexer.lex(markdown))`.

*Source: [plugin.ts:85](../../../../../apps/site/src/docs/plugin.ts#L85)*

### `inlines(tokens, resolve)`

*Takes `tokens` (list of `MarkedToken`) and `resolve` (`Resolve`); returns list of `Inline`.*

Delegates to `tokens.flatMap((token): Inline[] => { switch (token.type) { case "text": return token.t…`.

*Source: [plugin.ts:87–130](../../../../../apps/site/src/docs/plugin.ts#L87-L130)*

### `UNRESOLVED`

| Key | Value |
| :--- | :--- |
| `link` | (href) => ({ href, external: true }) |
| `image` | (src) => ({ src }) |

*Source: [plugin.ts:132–135](../../../../../apps/site/src/docs/plugin.ts#L132-L135)*

### `headingSlug(heading)`

*Takes `heading` (`Tokens.Heading`); returns text.*

Delegates to `slugOf(plainText(inlines(tokensOf(heading.tokens), UNRESOLVED)))`.

*Source: [plugin.ts:137](../../../../../apps/site/src/docs/plugin.ts#L137)*

### `toBlocks(tokens, resolve)`

*Takes `tokens` (list of `MarkedToken`) and `resolve` (`Resolve`); returns list of `Block`.*

Delegates to `tokens.flatMap((token): Block[] => { switch (token.type) { case "heading": return [{ ki…`.

*Source: [plugin.ts:139–187](../../../../../apps/site/src/docs/plugin.ts#L139-L187)*

### `pngDimensions(file)`

*Takes `file` (text); returns optional `{ readonly width: number; readonly height: number; }`.*

Reads file `file`, returns nothing (`undefined`) if the bytes' byte length is below 24, and returns nothing (`undefined`) when the first item in the bytes is not `0x89` or `bytes[1]` is not `0x50` or `bytes[2]` is not `0x4e` or `bytes[3]` is not `0x47`, otherwise returns an object containing `width` and `height`.

*Source: [plugin.ts:189–194](../../../../../apps/site/src/docs/plugin.ts#L189-L194)*

### `isAbsolute(href)`

*Takes `href` (text); returns yes/no flag.*

Delegates to `/^[a-z][a-z0-9+.-]*:/i.test(href)`.

*Source: [plugin.ts:196](../../../../../apps/site/src/docs/plugin.ts#L196)*

### `missing(what)`

*Takes `what` (text); returns never.*

Throws an error (`The docs figure lost its excerpt: ${what}`).

*Source: [plugin.ts:198–200](../../../../../apps/site/src/docs/plugin.ts#L198-L200)*

### `excerptLines(source, file, from, to)`

*Takes `source` (text), `file` (text), `from` (text), and `to` (text); returns text.*

- Splits `source` on "\n".
- Finds the position in the all where `line.includes(from)`.
- Finds the position in the all `(line, index) => index >= start && line.includes(to)`.
- If the start is -1 or the end is -1, calls `missing(`${file} from "${from}" to "${to}"`)`.
- Calls `all.slice(start, end + 1)`.
- Calls `Math.min(...picked.filter((line) => line.trim()).map((line) => /^ */.exec(line)?.[0].le…`.
- Joins `picked.map((line) => line.slice(indent))` with "\n".

*Source: [plugin.ts:202–210](../../../../../apps/site/src/docs/plugin.ts#L202-L210)*

### `chainOf(source)`

*Takes `source` (text); returns `{ nodes: string[][]; links: string[]; }`.*

- Transforms each item of `source.trim().split("\n")`.
- If the kind is not "flowchart LR", calls `missing(`a left-to-right flowchart, not "${kind}"`)`.
- Sets the order to an empty list.
- Sets the labels to `new Map<string, string>()`.
- Transforms each item of the lines.
- Returns an object containing `nodes` and `links`.

*Source: [plugin.ts:214–229](../../../../../apps/site/src/docs/plugin.ts#L214-L229)*

### `buildOrderQuintModule(watch)`

*Takes `watch` (function returning nothing); returns text.*

```mermaid
flowchart TD
    s1(["buildOrderQuintModule"])
    s2["Set direction"]
    s1 --> s2
    s3["Builds path from REPOSITORY / rel"]
    s2 --> s3
    s4["watch(abs)"]
    s3 --> s4
    s5["Splits readFileSync(abs, utf8) on \n"]
    s4 --> s5
    s6["Set headingDepth(line)"]
    s5 --> s6
    s7["Set sectionOf(depth, heading, within)"]
    s6 --> s7
    s8["For each title in Object.values(ORDER_STORIES)"]
    s7 --> s8
    s9["Set rules"]
    s8 --> s9
    s10["For each [id, storyId, heading] in ORDER_RULES"]
    s9 --> s10
    s11(["Return export const ORDER_QUINT_RULES = ${…"])
    s10 --> s11
```

- Sets the direction to ``${ORDER}/spec/index.md``.
- Builds a temporary path alongside the destination.
- Calls `watch(abs)`.
- Splits `readFileSync(abs, "utf8")` on "\n".
- Helper **`headingDepth(line)`** — Returns `/^(#{1,6}) /.exec(line)?.[1].length` (falling back to 0).
- Helper **`sectionOf(depth, heading, within)`:**
  - Finds the position in the order lines `(line, index) => index >= within[0] && index < within[1] &&…`.
  - Throws an error (`${rel} has no heading "${heading}" for the home page's Studio`) if the start is -1.
  - Finds the position in the order lines `(line, index) => index > start && headingDepth(line) > 0 &&…`.
  - Returns `[start, end === -1 ? orderLines.length : end]`.
- Walks through each title in `Object.values(ORDER_STORIES)`:
  - Calls `sectionOf(2, title)`.
- Sets the rules to an empty object.
- Walks through each entry (`id`, `storyId`, and `heading`) in the order rules (`ORDER_RULES`):
  - Sets the story title to the entry for the story ID in ORDER_STORIES.
  - Throws an error (`Unknown story "${storyId}"`) if the story title is missing.
  - Calls `sectionOf(3, heading, sectionOf(2, storyTitle))`.
  - Calls `orderLines.indexOf("```quint", from)`.
  - Calls `orderLines.indexOf("```", open + 1)`.
  - Throws an error (`${rel} has no Quint under "${heading}"`) if the open is -1 or the close is -1 or the close is at least the to.
  - Joins `orderLines.slice(open + 1, close)` with "\n".
  - Sets the kind to "always" when the quint starts with "pure def always", otherwise `quint.startsWith("pure def sometim…`.
  - Updates `rules[id] = { kind, quint }`.
- Returns ``export const ORDER_QUINT_RULES = ${JSON.stringify(rules)};\n``.

*Source: [plugin.ts:231–257](../../../../../apps/site/src/docs/plugin.ts#L231-L257)*

### `emitPagesLiteral(pages, assets)`

*Takes `pages` (list of any value) and `assets` (`ReadonlyMap<string, string>`); returns `{ readonly imports: readonly string[]; readonly literal: string; }`.*

- Sets the imports to an empty list.
- Serializes `pages` to JSON.
- Sets the asset index to 0.
- Walks through each entry (`abs` and `placeholder`) in the assets:
  - Serializes `placeholder` to JSON.
  - When `literal.includes(quoted)`:
    - Sets the ident to ``__asset_${String(assetIndex++)}``.
    - Appends ``import ${ident} from ${JSON.stringify(`${abs}?url`)};`` to the imports.
    - Updates the literal to `literal.replaceAll(quoted, ident)`.
- Returns `imports` and `literal`.

*Source: [plugin.ts:259–271](../../../../../apps/site/src/docs/plugin.ts#L259-L271)*

### `compileDocs(watch)`

*Takes `watch` (function returning nothing); returns `{ pages: { path: string; file: DocFile; slug: string; label: string; title: readonly Inline[]; blocks: Block[]; sections: { slug: any; label: string; }[]; }[]; assets: Map<string,…`.*

```mermaid
flowchart TD
    s1(["compileDocs"])
    s2["Set readRepo(rel)"]
    s1 --> s2
    s3["Set assets"]
    s2 --> s3
    s4["Set allowed asset root"]
    s3 --> s4
    s5["Set assetToken(rel)"]
    s4 --> s5
    s6["DOC_SOURCES.flatMap((source) = { const sectio…"]
    s5 --> s6
    s7["Set anchors"]
    s6 --> s7
    s8["For each draft in drafts"]
    s7 --> s8
    s9["DOC_SOURCES.flatMap((source) = source.omit.fi…"]
    s8 --> s9
    s10{"the unknown is non-empty?"}
    s9 --> s10
    s11["Fail: an error"]
    s10 -- "Yes" --> s11
    s12["Filters drafts ((draft) = !draft.source.omit.…"]
    s10 --> s12
    s13["Filters kept ((draft, index) = kept.findIndex…"]
    s12 --> s13
    s14{"the taken is non-empty?"}
    s13 --> s14
    s15["Fail: an error"]
    s14 -- "Yes" --> s15
    s16["Set resolverFor(file)"]
    s14 --> s16
    s17["Maps each item of kept ((draft) = { const all…"]
    s16 --> s17
    s18["readRepo(${ORDER}/spec/index.md)"]
    s17 --> s18
    s19["readRepo(${ORDER}/spec/lock.json)"]
    s18 --> s19
    s20["readRepo(${ORDER}/src/app.vibe)"]
    s19 --> s20
    s21["readRepo(${ORDER}/test/app.test.vibe)"]
    s20 --> s21
    s22["lex(orderSpec)"]
    s21 --> s22
    s23["Set afterHeading(heading, take)"]
    s22 --> s23
    s24["Set markdownOf(tokens)"]
    s23 --> s24
    s25["Set story"]
    s24 --> s25
```

- Helper **`readRepo(rel)`:**
  - Builds a temporary path alongside the destination.
  - Calls `watch(abs)`.
  - Reads file `abs`.
- Sets the assets to `new Map<string, string>()`.
- Sets the allowed asset root to ``${path.join(REPOSITORY, ".github", "assets")}${path.sep}``.
- Helper **`assetToken(rel)`:**
  - Calls `path.posix.normalize(rel).replace(/^\/+/, "")`.
  - Resolves path from `REPOSITORY` / `normalized`.
  - When the normalized starts with ".github/assets/" and the abs starts with allowedAssetRoot and `existsSync(abs)`:
    - Calls `watch(abs)`.
    - Looks up the abs in the assets.
    - When the placeholder is missing:
      - Updates the placeholder to ``__SITE_ASSET_${String(assets.size)}__``.
      - Saves the abs in the assets.
    - Calls `pngDimensions(abs)`.
    - Returns `{ src: placeholder, ...(dims ?? {}) }`.
  - Returns an object containing `src` and `normalized`.
- Calls `DOC_SOURCES.flatMap((source) => { const sections: MarkedToken[][] = [[]]; for (const to…`.
- Sets the anchors to `new Map<string, string>()`.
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
- Filters the drafts to items where `!draft.source.omit.includes(draft.slug)`.
- Filters the kept to items `(draft, index) => kept.findIndex((other) => other.path === …`.
- Throws an error if the taken is non-empty.
- Helper **`resolverFor(file)`** — Returns `{ link(href) { if (isAbsolute(href)) return { href, external: true }; const [linkPath = "…`.
- Transforms each item of the kept.
- Calls `readRepo(`${ORDER}/spec/index.md`)`.
- Calls `readRepo(`${ORDER}/spec/lock.json`)`.
- Calls `readRepo(`${ORDER}/src/app.vibe`)`.
- Calls `readRepo(`${ORDER}/test/app.test.vibe`)`.
- Calls `lex(orderSpec)`.
- Helper **`afterHeading(heading, take)`:**
  - Finds the position in the spec tokens whose type matches `"heading" && token.text === headi…`.
  - Finds the entry in `specTokens.slice(at + 1)` `take`.
  - Sets the head token to the entry for the at in specTokens.
  - If the at is -1 or the head token is missing or the found is missing, calls `missing(`${ORDER}/spec/index.md, "${heading}"`)`.
  - Returns `[headToken, found]`.
- Helper **`markdownOf(tokens)`** — Joins `tokens.map((token) => token.raw.trimEnd())` with "\n\n".
- Sets the story (`STORY`) to "Story: Check out".
- Sets the rule (`RULE`) to "A payment never exceeds the balance".
- Calls `afterHeading(STORY, (token) => token.type === "blockquote")`.
- Calls `afterHeading(RULE, (token) => token.type === "paragraph")`.
- Calls `afterHeading(RULE, (token) => token.type === "code")`.
- Sets the pipeline to `[ { id: "story", label: "Story", caption: "A story says what a person wants from th…`.
- Finds the entry in the pages whose file matches `"SPEC.md" && page.slug === slugOf("…`.
- Finds the entry in the stages page's blocks whose kind matches "table".
- If the stages table's kind is not "table", calls `missing(`SPEC.md, "Stages of \`pnpm check\`"`)`.
- Transforms each item of the stages table's rows.
- Calls `pages.filter((page) => page.file === "SPEC.md").flatMap((page) => page.blocks)`.
- Finds the position in the spec blocks whose kind matches `"heading" && block.slug === "revi…`.
- Finds the entry in `specBlocks.slice(reviewAt + 1)` whose kind matches `"heading" || (block.kind === "cod…`.
- Sets the relies source to the mermaid block's text when the review at is not -1 and the mermaid block's kind is "code", otherwise `missing("the…`.
- Calls `chainOf(reliesSource)`.
- Returns `pages`, `assets`, `pipeline`, `stages`, and `relies`.

*Source: [plugin.ts:273–454](../../../../../apps/site/src/docs/plugin.ts#L273-L454)*

### `buildDocsModule(compiled)`

*Takes `compiled` (`CompiledDocs`); returns text.*

Sets `{ pages, assets, pipeline, stages, reli…` to the compiled, calls `emitPagesLiteral(pages, assets)`, transforms each item of the doc sources (`DOC_SOURCES`), and joins `[
    ...imports,
    `export const DOC_PAGES = ${literal};`,
    `const GROUP_META = ${JSON.stringify(groupMeta)};`,
    `export const DOC_GROUPS = GROUP_META.map((group) => ({ label: group.label, pages: DOC_PAGES.filter((page) => page.file === group.file) }));`,
    `export const PIPELINE = ${JSON.stringify(pipeline)};`,
    `export const STAGES = ${JSON.stringify(stages)};`,
    `export const RELIES = ${JSON.stringify(relies)};`,
    "",
  ]` with "\n".

*Source: [plugin.ts:458–472](../../../../../apps/site/src/docs/plugin.ts#L458-L472)*

### `buildDocsNavModule(compiled)`

*Takes `compiled` (`CompiledDocs`); returns text.*

Sets `{ pages, pipeline, stages, relies }` to the compiled, transforms each item of the pages, transforms each item of the doc sources (`DOC_SOURCES`), and joins `[
    `export const DOC_NAV_ORDER = ${JSON.stringify(navOrder)};`,
    `const GROUP_META = ${JSON.stringify(groupMeta)};`,
    `export const DOC_NAV_GROUPS = GROUP_META.map((group) => ({ label: group.label, pages: DOC_NAV_ORDER.filter((page) => page.file === group.file) }));`,
    `export const PIPELINE = ${JSON.stringify(pipeline)};`,
    `export const STAGES = ${JSON.stringify(stages)};`,
    `export const RELIES = ${JSON.stringify(relies)};`,
    "",
  ]` with "\n".

*Source: [plugin.ts:474–487](../../../../../apps/site/src/docs/plugin.ts#L474-L487)*

### `buildDocsFileModule(file, compiled)`

*Takes `file` (`DocFile`) and `compiled` (`CompiledDocs`); returns text.*

Sets `{ pages, assets }` to the compiled, filters the pages to items whose file matches the file, calls `emitPagesLiteral(subset, assets)`, and joins `[...imports, `export const DOC_FILE_PAGES = ${literal};`, ""]` with "\n".

*Source: [plugin.ts:489–494](../../../../../apps/site/src/docs/plugin.ts#L489-L494)*

### `isDocFile(value)`

*Takes `value` (text); returns yes/no flag.*

Returns value === "README.md" || value === "SPEC.md.

*Source: [plugin.ts:496–497](../../../../../apps/site/src/docs/plugin.ts#L496-L497)*

### `siteDocsPlugin(watched?)`

*Takes optional `watched` (set of text); returns `Plugin`.*

```mermaid
flowchart TD
    s1(["siteDocsPlugin"])
    s2["Set deps by module"]
    s1 --> s2
    s3["Set added to watcher"]
    s2 --> s3
    s4["Set dev server"]
    s3 --> s4
    s5["Set cached docs"]
    s4 --> s5
    s6["Set trackInWatcher(file)"]
    s5 --> s6
    s7["Set getCompiledDocs(watch)"]
    s6 --> s7
    s8["service_impl"]
    s7 --> s8
```

- Sets the deps by module to `new Map<string, Set<string>>()`.
- Sets the added to watcher to `new Set<string>()`.
- Sets the dev server to nothing (`undefined`).
- Sets the cached docs to nothing (`undefined`).
- Helper **`trackInWatcher(file)`:**
  - Returns if the dev server is missing or the added to watcher already contains the file.
  - Adds the file to the added to watcher.
  - Calls `devServer.watcher.add(file)`.
- Helper **`getCompiledDocs(watch)`:**
  - When the cached docs is missing:
    - Sets the collected to `new Set<string>()`.
    - Calls `compileDocs((file) => { collected.add(path.resolve(file)); })`.
    - Updates the cached docs to `{ result, deps: [...collected] }`.
  - Walks through each file in the cached docs' deps:
    - Calls `watch(file)`.
  - Returns the cached docs' result.
- **`configureServer(server)`:**
  - Updates the dev server to the server.
  - Walks through each deps in `depsByModule.values()`:
    - Walks through each file in the deps:
      - Calls `trackInWatcher(file)`.
  - Helper **`onRepoFileEvent(changedFile)`:**
    - Resolves path from `changedFile`.
    - If `cachedDocs?.deps.includes(resolved)`, updates the cached docs to nothing (`undefined`).
    - Sets the invalidated to false.
    - Walks through each entry (`moduleId` and `deps`) in the deps by module:
      - When the deps already contains the resolved:
        - Walks through each environment in `Object.values(server.environments)`:
          - Calls `environment.moduleGraph.getModuleById(moduleId)`.
          - When the mod exists:
            - Calls `environment.moduleGraph.invalidateModule(mod)`.
            - Updates the invalidated to true.
    - If the invalidated exists, calls `server.ws.send({ type: "full-reload", path: "*" })`.
  - Calls `server.watcher.on("change", onRepoFileEvent)`.
  - Calls `server.watcher.on("add", onRepoFileEvent)`.
  - Calls `server.watcher.on("unlink", onRepoFileEvent)`.
  - Helper **`server.httpServer?.once("close")`:**
    - Calls `server.watcher.off("change", onRepoFileEvent)`.
    - Calls `server.watcher.off("add", onRepoFileEvent)`.
    - Calls `server.watcher.off("unlink", onRepoFileEvent)`.
    - Calls `addedToWatcher.clear()`.
    - Updates the cached docs to nothing (`undefined`).
    - Updates the dev server to nothing (`undefined`).
- **`resolveId(id)`:**
  - Returns the resolved docs ID (`RESOLVED_DOCS_ID`) if the ID is the docs ID (`DOCS_ID`).
  - Returns the resolved docs navigation ID (`RESOLVED_DOCS_NAV_ID`) if the ID is the docs navigation ID (`DOCS_NAV_ID`).
  - Returns the resolved order quint ID (`RESOLVED_ORDER_QUINT_ID`) if the ID is the order quint ID (`ORDER_QUINT_ID`).
  - Returns ``\0${id}`` when the ID starts with DOCS_FILE_PREFIX and `isDocFile(id.slice(DOCS_FILE_PREFIX.length))`, otherwise returns nothing (`undefined`).
- **`load(id)`:**
  - Sets the deps to `new Set<string>()`.
  - Helper **`watch(file)`:**
    - Resolves path from `file`.
    - Adds the resolved to the deps.
    - Calls `watched?.add(resolved)`.
    - Calls `this.addWatchFile(resolved)`.
    - Calls `trackInWatcher(resolved)`.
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
          - If the file is a doc file, updates the code to `buildDocsFileModule(file, getCompiledDocs(watch))`.
  - If the code is present, saves the ID in the deps by module.
  - Returns the code.

*Source: [plugin.ts:499–586](../../../../../apps/site/src/docs/plugin.ts#L499-L586)*
