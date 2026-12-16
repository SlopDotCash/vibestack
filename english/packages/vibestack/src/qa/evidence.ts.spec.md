# Module Specification: `evidence.ts`

- **Source:** `packages/vibestack/src/qa/evidence.ts` (TypeScript, rev `76591fbbf31b`)
- **Coverage:** 20 explained · 0 partial · 0 opaque (20 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `QaConsoleMessageLike` | `type: string`, `text: string`, `location?: { url?: string; lineNumber?: number; columnNumber?: number }` | `evidence.ts:L6-L10` |
| export interface | `QaResponseLike` | `url: string`, `status: number`, `statusText?: string`, `request?: { method?(): string; resourceType?(): string }` | `evidence.ts:L12-L17` |
| export interface | `QaPageLike` | `url?: string`, `on: unknown`, `on: unknown`, `on: unknown`, `off?: unknown`, `removeListener?: unknown`, `evaluate?: Promise<R>`, `screenshot?: Promise<unknown>`, `locator?: { ariaSnapshot?(): Promise<string> }` — *Intent: Structural Playwright-compatible Page interface (zero runtime dependency on Playwright).* | `evidence.ts:L20-L30` |
| export interface | `QaConsoleError` | `text: string`, `url?: string`, `lineNumber?: number`, `columnNumber?: number` | `evidence.ts:L32-L37` |
| export interface | `QaFailedRequest` | `url: string`, `status: number`, `statusText?: string`, `method?: string`, `resourceType?: string` | `evidence.ts:L39-L45` |
| export interface | `QaOverflowFinding` | `kind: "document-overflow" \| "element-overflow" \| "clipped-text"`, `selector: string`, `text?: string`, `overflowPx: number`, `scrollWidth?: number`, `clientWidth?: number`, `scrollHeight?: number`, `clientHeight?: number` | `evidence.ts:L47-L56` |
| export interface | `QaEmulatorRequestRecord` | `origin: string`, `requests: unknown[]`, `error?: string` | `evidence.ts:L58-L62` |
| export interface | `QaEvidenceBundle` | `storyId: string`, `status: "pass" \| "fail"`, `timestamp: string`, `url?: string`, `consoleErrors: QaConsoleError[]`, `pageErrors: string[]`, `failedRequests: QaFailedRequest[]`, `overflowFindings: QaOverflowFinding[]`, `ariaSnapshot?: string`, `emulatorRequests?: QaEmulatorRequestRecord[]`, `screenshotPath?: string`, `notes?: string[]` | `evidence.ts:L64-L77` |
| export interface | `QaProbeOptions` | `minErrorStatus?: number`, `ignoreUrlPatterns?: readonly (string \| RegExp)[]`, `ignoreConsolePatterns?: readonly (string \| RegExp)[]`, `fetchImpl?: typeof fetch` | `evidence.ts:L79-L88` |
| export interface | `QaCollectOptions` | `storyId?: string`, `status?: "pass" \| "fail"`, `checkOverflow?: boolean`, `captureAriaSnapshot?: boolean`, `screenshotPath?: string`, `emulatorOrigins?: readonly string[]`, `emulatorNamespace?: string`, `notes?: readonly string[]` | `evidence.ts:L90-L99` |
| export interface | `QaProbeHandle` | readonly `consoleErrors: readonly QaConsoleError[]`, readonly `pageErrors: readonly string[]`, readonly `failedRequests: readonly QaFailedRequest[]`, `reset: void`, `collect: Promise<QaEvidenceBundle>`, `detach: void` | `evidence.ts:L101-L108` |
| export interface | `StoryFlow` | `id: string`, `title: string`, `stories: readonly [string, ...string[]]`, `run: Promise<void> \| void` | `evidence.ts:L110-L115` |
| export interface | `WrittenEvidenceBundle` | `evidenceDir: string`, `summaryPath: string`, `bundle: QaEvidenceBundle` | `evidence.ts:L403-L407` |

## Behaviors

### `OVERFLOW_CHECK_SCRIPT` (exported value)

- **Author intent (jsdoc):** Self-contained browser JS snippet detecting horizontal viewport overflow and clipped text elements. Pass to `page.evaluate(OVERFLOW_CHECK_SCRIPT)`.
- **Contract (declared/inferred):** Returns `"(() => {\n const findings = [];\n const vw = window.innerWidth || document.documentElement.clientWidth || 0;\n const docOverflow = document.documentElement.scrollWidth - vw;\n if…`

**Execution sequence:**
1. Sets `OVERFLOW_CHECK_SCRIPT` to ``(() => { const findings = []; const vw = window.innerWidth || document.documentEle…`.

<details>
<summary>Details & Provenance (`evidence.ts:L121-L213`, status: explained)</summary>

- Raw return type: `"(() => {\n const findings = [];\n const vw = window.innerWidth || document.documentElement.clientWidth || 0;\n const docOverflow = document.documentElement.scrollWidth - vw;\n if…`
- Source span: `packages/vibestack/src/qa/evidence.ts:121-213` (offsets `3725..7569`, hash `566fe4af09bc`)

</details>

### `matchesAny` (function)

- **Inputs:** `value: string`, `patterns: readonly (string | RegExp)[] | undefined`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!patterns?.length`:
   1. Returns `false`.
2. Returns result of: Calls `patterns.some((pattern) => { if (typeof pattern === "string") return value.includes(pat…`.

<details>
<summary>Details & Provenance (`evidence.ts:L215-L222`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/evidence.ts:215-222` (offsets `7571..7881`, hash `af22e92c37ad`)

</details>

### `attachQaProbes` (exported function)

- **Author intent (jsdoc):** Attach `pageerror`, `console` (`error`), and `response` (`status >= 400`) probes to any Playwright-compatible page and expose `collect(...)` and `detach()`.
- **Inputs:** `page: QaPageLike`, `options: QaProbeOptions`
- **Contract (declared/inferred):** Returns `QaProbeHandle`

**Execution sequence:**
1. Sets `minStatus` to `options.minErrorStatus ?? 400`.
2. Sets `fetchImpl` to `options.fetchImpl ?? globalThis.fetch`.
3. Sets `consoleErrors` to `[]`.
4. Sets `pageErrors` to `[]`.
5. Sets `failedRequests` to `[]`.
6. Sets `onPageError` to `(error: Error) => { const message = error instanceof Error ? (error.stack || error.…`.
7. Sets `onConsole` to `(message: QaConsoleMessageLike) => { if (message.type() !== "error") return; const …`.
8. Sets `onResponse` to `(response: QaResponseLike) => { const status = response.status(); if (status < minS…`.
9. Calls `page.on("pageerror", onPageError)`.
10. Calls `page.on("console", onConsole)`.
11. Calls `page.on("response", onResponse)`.
12. Sets `detach` to `() => { const remove = page.off?.bind(page) ?? page.removeListener?.bind(page); if …`.
13. Sets `collect` to `async (collectOptions: QaCollectOptions = {}): Promise<QaEvidenceBundle> => { const…`.
14. **Implements service methods:**
   **Method** `reset()`:
      1. Mutates state: consoleErrors.length = 0.
      2. Mutates state: pageErrors.length = 0.
      3. Mutates state: failedRequests.length = 0.

<details>
<summary>Details & Provenance (`evidence.ts:L228-L387`, status: explained)</summary>

- Raw return type: `QaProbeHandle`
- Source span: `packages/vibestack/src/qa/evidence.ts:228-387` (offsets `8054..14320`, hash `05e78a385b54`)

</details>

### `sanitizeSlug` (function)

- **Inputs:** `slug: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `cleaned`: Calls `slug .replaceAll("\\", "/") .replace(/[^a-zA-Z0-9_-]+/g, "-") .replace(/^-+|-+$/g, "")`.
2. **If** `!cleaned`:
   1. Returns `"story"`.
3. **If** `cleaned.length <= MAX_SLUG_LENGTH`:
   1. Returns `cleaned`.
4. Stores as `suffix`: Calls `createHash("sha256").update(slug).digest("hex").slice(0, 8)`.
5. Stores as `prefix`: Calls `cleaned.slice(0, MAX_SLUG_LENGTH - 9).replace(/-+$/, "")`.
6. Returns ``${prefix}-${suffix}``.

<details>
<summary>Details & Provenance (`evidence.ts:L391-L401`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/evidence.ts:391-401` (offsets `14351..14790`, hash `f46b6e639518`)

</details>

### `writeEvidenceBundle` (exported function)

- **Author intent (jsdoc):** Redact any sensitive tokens/headers/query params from `bundle` and write `.cache/qa/evidence/<storySlug>/summary.json`.
- **Inputs:** `root: string`, `storySlug: string`, `bundle: QaEvidenceBundle`
- **Contract (declared/inferred):** Returns `WrittenEvidenceBundle`

**Execution sequence:**
1. Stores as `safeSlug`: Calls `sanitizeSlug(storySlug)`.
2. Stores as `evidenceRoot`: Calls `path.join(path.resolve(root), ".cache", "qa", "evidence")`.
3. Stores as `evidenceDir`: Calls `path.resolve(evidenceRoot, safeSlug)`.
4. Stores as `rel`: Calls `path.relative(evidenceRoot, evidenceDir)`.
5. **If** `!rel || rel === "." || rel.startsWith("..") || path.isAbsolute(rel)`:
   1. **Throws** `new Error(`invalid story slug for evidence bundle: ${storySlug}`)`.
6. Stores as `summaryPath`: Calls `path.join(evidenceDir, "summary.json")`.
7. Stores as `redacted`: Calls `redactPayload(bundle)`.
8. Calls `assertNoSecrets(redacted, `evidence bundle for ${storySlug}`)`.
9. Calls `writeWhole(summaryPath, `${JSON.stringify(redacted, null, 2)}\n`)`.
10. Returns `{ evidenceDir, summaryPath, bundle: redacted }`.

<details>
<summary>Details & Provenance (`evidence.ts:L413-L426`, status: explained)</summary>

- Raw return type: `WrittenEvidenceBundle`
- Source span: `packages/vibestack/src/qa/evidence.ts:413-426` (offsets `15044..15860`, hash `70e08bbf9737`)

</details>

### `defineStoryFlow` (exported function)

- **Author intent (jsdoc):** Declare a typed story-linked QA flow bound to one or more canonical spec stories.
- **Inputs:** `flow: StoryFlow<TContext>`
- **Contract (declared/inferred):** Returns `StoryFlow<TContext>`

**Execution sequence:**
1. **If** `!flow.id.trim()`:
   1. **Throws** `new Error("defineStoryFlow: flow.id must be non-empty")`.
2. **If** `!flow.title.trim()`:
   1. **Throws** `new Error("defineStoryFlow: flow.title must be non-empty")`.
3. **If** `!Array.isArray(flow.stories) || flow.stories.length === 0 || flow.stories.some(…`:
   1. **Throws** `new Error("defineStoryFlow: flow.stories must contain at least one non-empty st…`.
4. **If** `typeof flow.run !== "function"`:
   1. **Throws** `new Error("defineStoryFlow: flow.run must be a function")`.
5. Returns `flow`.

<details>
<summary>Details & Provenance (`evidence.ts:L429-L437`, status: explained)</summary>

- Raw return type: `StoryFlow<TContext>`
- Source span: `packages/vibestack/src/qa/evidence.ts:429-437` (offsets `15951..16590`, hash `b1bfdf383dc2`)

</details>
