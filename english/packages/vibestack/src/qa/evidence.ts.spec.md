# evidence.ts

*Source: [packages/vibestack/src/qa/evidence.ts](../../../../../packages/vibestack/src/qa/evidence.ts) · TypeScript · rev `76591fbbf31b`*

## Types & Contracts

- **`QaConsoleMessageLike`** *(interface)* — `type: string`, `text: string`, `location?: { url?: string; lineNumber?: number; columnNumber?: number }` · [evidence.ts:6–10](../../../../../packages/vibestack/src/qa/evidence.ts#L6-L10)
- **`QaResponseLike`** *(interface)* — `url: string`, `status: number`, `statusText?: string`, `request?: { method?(): string; resourceType?(): string }` · [evidence.ts:12–17](../../../../../packages/vibestack/src/qa/evidence.ts#L12-L17)
- **`QaPageLike`** *(interface)* — Structural Playwright-compatible Page interface (zero runtime dependency on Playwright). (`url?: string`, `on: unknown`, `on: unknown`, `on: unknown`, `off?: unknown`, `removeListener?: unknown`, `evaluate?: Promise<R>`, `screenshot?: Promise<unknown>`, `locator?: { ariaSnapshot?(): Promise<string> }`) · [evidence.ts:20–30](../../../../../packages/vibestack/src/qa/evidence.ts#L20-L30)
- **`QaConsoleError`** *(interface)* — `text: string`, `url?: string`, `lineNumber?: number`, `columnNumber?: number` · [evidence.ts:32–37](../../../../../packages/vibestack/src/qa/evidence.ts#L32-L37)
- **`QaFailedRequest`** *(interface)* — `url: string`, `status: number`, `statusText?: string`, `method?: string`, `resourceType?: string` · [evidence.ts:39–45](../../../../../packages/vibestack/src/qa/evidence.ts#L39-L45)
- **`QaOverflowFinding`** *(interface)* — `kind: "document-overflow" | "element-overflow" | "clipped-text"`, `selector: string`, `text?: string`, `overflowPx: number`, `scrollWidth?: number`, `clientWidth?: number`, `scrollHeight?: number`, `clientHeight?: number` · [evidence.ts:47–56](../../../../../packages/vibestack/src/qa/evidence.ts#L47-L56)
- **`QaEmulatorRequestRecord`** *(interface)* — `origin: string`, `requests: unknown[]`, `error?: string` · [evidence.ts:58–62](../../../../../packages/vibestack/src/qa/evidence.ts#L58-L62)
- **`QaEvidenceBundle`** *(interface)* — `storyId: string`, `status: "pass" | "fail"`, `timestamp: string`, `url?: string`, `consoleErrors: QaConsoleError[]`, `pageErrors: string[]`, `failedRequests: QaFailedRequest[]`, `overflowFindings: QaOverflowFinding[]`, `ariaSnapshot?: string`, `emulatorRequests?: QaEmulatorRequestRecord[]`, `screenshotPath?: string`, `notes?: string[]` · [evidence.ts:64–77](../../../../../packages/vibestack/src/qa/evidence.ts#L64-L77)
- **`QaProbeOptions`** *(interface)* — `minErrorStatus?: number`, `ignoreUrlPatterns?: readonly (string | RegExp)[]`, `ignoreConsolePatterns?: readonly (string | RegExp)[]`, `fetchImpl?: typeof fetch` · [evidence.ts:79–88](../../../../../packages/vibestack/src/qa/evidence.ts#L79-L88)
- **`QaCollectOptions`** *(interface)* — `storyId?: string`, `status?: "pass" | "fail"`, `checkOverflow?: boolean`, `captureAriaSnapshot?: boolean`, `screenshotPath?: string`, `emulatorOrigins?: readonly string[]`, `emulatorNamespace?: string`, `notes?: readonly string[]` · [evidence.ts:90–99](../../../../../packages/vibestack/src/qa/evidence.ts#L90-L99)
- **`QaProbeHandle`** *(interface)* — readonly `consoleErrors: readonly QaConsoleError[]`, readonly `pageErrors: readonly string[]`, readonly `failedRequests: readonly QaFailedRequest[]`, `reset: void`, `collect: Promise<QaEvidenceBundle>`, `detach: void` · [evidence.ts:101–108](../../../../../packages/vibestack/src/qa/evidence.ts#L101-L108)
- **`StoryFlow`** *(interface)* — `id: string`, `title: string`, `stories: readonly [string, ...string[]]`, `run: Promise<void> | void` · [evidence.ts:110–115](../../../../../packages/vibestack/src/qa/evidence.ts#L110-L115)
- **`WrittenEvidenceBundle`** *(interface)* — `evidenceDir: string`, `summaryPath: string`, `bundle: QaEvidenceBundle` · [evidence.ts:403–407](../../../../../packages/vibestack/src/qa/evidence.ts#L403-L407)

## Behavior

### `OVERFLOW_CHECK_SCRIPT`

Self-contained browser JS snippet detecting horizontal viewport overflow and clipped text elements. Pass to `page.evaluate(OVERFLOW_CHECK_SCRIPT)`.

*Returns `"(() => {\n const findings = [];\n const vw = window.innerWidth || document.documentElement.clientWidth || 0;\n const docOverflow = document.documentElement.scrollWidth - vw;\n if…`.*

Sets the overflow check script (`OVERFLOW_CHECK_SCRIPT`) to ``(() => { const findings = []; const vw = window.innerWidth || document.documentEle…`.

*Source: [evidence.ts:121–213](../../../../../packages/vibestack/src/qa/evidence.ts#L121-L213)*

### `matchesAny(value, patterns)`

*Takes `value` (`string`) and `patterns` (`readonly (string | RegExp)[] | undefined`); returns `boolean`.*

Returns false if `!patterns?.length`, then delegates to `patterns.some((pattern) => { if (typeof pattern === "string") return value.includes(pat…`.

*Source: [evidence.ts:215–222](../../../../../packages/vibestack/src/qa/evidence.ts#L215-L222)*

### `attachQaProbes(page, options?)`

Attach `pageerror`, `console` (`error`), and `response` (`status >= 400`) probes to any Playwright-compatible page and expose `collect(...)` and `detach()`.

*Takes `page` (`QaPageLike`) and optional `options` (`QaProbeOptions`); returns `QaProbeHandle`.*

- Sets the minimum status to `options.minErrorStatus ?? 400`.
- Sets the fetch impl to `options.fetchImpl ?? globalThis.fetch`.
- Sets the console errors to an empty list.
- Sets the page errors to an empty list.
- Sets the failed requests to an empty list.
- Sets the on page error to `(error: Error) => { const message = error instanceof Error ? (error.stack || error.…`.
- Sets the on console to `(message: QaConsoleMessageLike) => { if (message.type() !== "error") return; const …`.
- Sets the on response to `(response: QaResponseLike) => { const status = response.status(); if (status < minS…`.
- Calls `page.on("pageerror", onPageError)`.
- Calls `page.on("console", onConsole)`.
- Calls `page.on("response", onResponse)`.
- Sets the detach to `() => { const remove = page.off?.bind(page) ?? page.removeListener?.bind(page); if …`.
- Sets the collect to `async (collectOptions: QaCollectOptions = {}): Promise<QaEvidenceBundle> => { const…`.
- **`reset()`:**
  - Updates `consoleErrors.length = 0`.
  - Updates `pageErrors.length = 0`.
  - Updates `failedRequests.length = 0`.

*Source: [evidence.ts:228–387](../../../../../packages/vibestack/src/qa/evidence.ts#L228-L387)*

### `sanitizeSlug(slug)`

*Takes `slug` (`string`); returns `string`.*

- Calls `slug .replaceAll("\\", "/") .replace(/[^a-zA-Z0-9_-]+/g, "-") .replace(/^-+|-+$/g, "")`.
- Returns "story" if the cleaned is missing.
- Returns the cleaned if the cleaned's length is at most the maximum slug length (`MAX_SLUG_LENGTH`).
- Calls `createHash("sha256").update(slug).digest("hex").slice(0, 8)`.
- Calls `cleaned.slice(0, MAX_SLUG_LENGTH - 9).replace(/-+$/, "")`.
- Returns ``${prefix}-${suffix}``.

*Source: [evidence.ts:391–401](../../../../../packages/vibestack/src/qa/evidence.ts#L391-L401)*

### `writeEvidenceBundle(root, storySlug, bundle)`

Redact any sensitive tokens/headers/query params from `bundle` and write `.cache/qa/evidence/<storySlug>/summary.json`.

*Takes `root` (`string`), `storySlug` (`string`), and `bundle` (`QaEvidenceBundle`); returns `WrittenEvidenceBundle`.*

- Calls `sanitizeSlug(storySlug)`.
- Calls `path.join(path.resolve(root), ".cache", "qa", "evidence")`.
- Calls `path.resolve(evidenceRoot, safeSlug)`.
- Calls `path.relative(evidenceRoot, evidenceDir)`.
- Throws an error (`invalid story slug for evidence bundle: ${storySlug}`) if the direction is missing or the direction is "." or the direction starts with ".." or `path.isAbsolute(rel)`.
- Calls `path.join(evidenceDir, "summary.json")`.
- Calls `redactPayload(bundle)`.
- Calls `assertNoSecrets(redacted, `evidence bundle for ${storySlug}`)`.
- Calls `writeWhole(summaryPath, `${JSON.stringify(redacted, null, 2)}\n`)`.
- Returns `{ evidenceDir, summaryPath, bundle: redacted }`.

*Source: [evidence.ts:413–426](../../../../../packages/vibestack/src/qa/evidence.ts#L413-L426)*

### `defineStoryFlow(flow)`

Declare a typed story-linked QA flow bound to one or more canonical spec stories.

*Takes `flow` (`StoryFlow<TContext>`); returns `StoryFlow<TContext>`.*

- Throws an error ("defineStoryFlow: flow.id must be non-empty") if `!flow.id.trim()`.
- Throws an error ("defineStoryFlow: flow.title must be non-empty") if `!flow.title.trim()`.
- Throws an error if `!Array.isArray(flow.stories)` or the flow's stories is empty or `flow.stories.some((s) => typeof s !== "string" || !s.trim())`.
- Throws an error ("defineStoryFlow: flow.run must be a function") if the flow's run is not a function.
- Returns the flow.

*Source: [evidence.ts:429–437](../../../../../packages/vibestack/src/qa/evidence.ts#L429-L437)*
