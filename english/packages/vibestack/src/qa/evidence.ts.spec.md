# evidence.ts

*Source: [packages/vibestack/src/qa/evidence.ts](../../../../../packages/vibestack/src/qa/evidence.ts) · TypeScript · rev `76591fbbf31b`*

## Overview

```mermaid
flowchart LR
    attachQaProbes["attachQaProbes"]
    QaOverflowFinding["QaOverflowFinding"]
    OVERFLOW_CHECK_SCRIPT["OVERFLOW_CHECK_SCRIPT"]
    writeEvidenceBundle["writeEvidenceBundle"]
    sanitizeSlug["sanitizeSlug"]
    attachQaProbes --> QaOverflowFinding
    attachQaProbes --> OVERFLOW_CHECK_SCRIPT
    writeEvidenceBundle --> sanitizeSlug
```

## Data Shapes & Contracts

### `QaConsoleMessageLike` *(Data Shape)* · [evidence.ts:6–10](../../../../../packages/vibestack/src/qa/evidence.ts#L6-L10)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **type** | text | required |
| **text** | text | required |
| **location** | `{ url?: string; lineNumber?: number; columnNumber?: number }` | optional |

### `QaResponseLike` *(Data Shape)* · [evidence.ts:12–17](../../../../../packages/vibestack/src/qa/evidence.ts#L12-L17)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **url** | text | required |
| **status** | number | required |
| **statusText** | text | optional |
| **request** | `{ method?(): string; resourceType?(): string }` | optional |

### `QaPageLike` *(Data Shape)* · [evidence.ts:20–30](../../../../../packages/vibestack/src/qa/evidence.ts#L20-L30)

Structural Playwright-compatible Page interface (zero runtime dependency on Playwright).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **url** | text | optional |
| **on** | any value | required |
| **on** | any value | required |
| **on** | any value | required |
| **off** | any value | optional |
| **removeListener** | any value | optional |
| **evaluate** | async `R` | optional |
| **screenshot** | async any value | optional |
| **locator** | `{ ariaSnapshot?(): Promise<string> }` | optional |

### `QaConsoleError` *(Data Shape)* · [evidence.ts:32–37](../../../../../packages/vibestack/src/qa/evidence.ts#L32-L37)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **text** | text | required |
| **url** | text | optional |
| **lineNumber** | number | optional |
| **columnNumber** | number | optional |

### `QaFailedRequest` *(Data Shape)* · [evidence.ts:39–45](../../../../../packages/vibestack/src/qa/evidence.ts#L39-L45)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **url** | text | required |
| **status** | number | required |
| **statusText** | text | optional |
| **method** | text | optional |
| **resourceType** | text | optional |

### `QaOverflowFinding` *(Data Shape)* · [evidence.ts:47–56](../../../../../packages/vibestack/src/qa/evidence.ts#L47-L56)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | "document-overflow", "element-overflow", or "clipped-text" | required |
| **selector** | text | required |
| **text** | text | optional |
| **overflowPx** | number | required |
| **scrollWidth** | number | optional |
| **clientWidth** | number | optional |
| **scrollHeight** | number | optional |
| **clientHeight** | number | optional |

### `QaEmulatorRequestRecord` *(Data Shape)* · [evidence.ts:58–62](../../../../../packages/vibestack/src/qa/evidence.ts#L58-L62)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **origin** | text | required |
| **requests** | list of any value | required |
| **error** | text | optional |

### `QaEvidenceBundle` *(Data Shape)* · [evidence.ts:64–77](../../../../../packages/vibestack/src/qa/evidence.ts#L64-L77)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **storyId** | text | required |
| **status** | "pass" or "fail" | required |
| **timestamp** | text | required |
| **url** | text | optional |
| **consoleErrors** | list of `QaConsoleError` | required |
| **pageErrors** | list of text | required |
| **failedRequests** | list of `QaFailedRequest` | required |
| **overflowFindings** | list of `QaOverflowFinding` | required |
| **ariaSnapshot** | text | optional |
| **emulatorRequests** | list of `QaEmulatorRequestRecord` | optional |
| **screenshotPath** | text | optional |
| **notes** | list of text | optional |

### `QaProbeOptions` *(Data Shape)* · [evidence.ts:79–88](../../../../../packages/vibestack/src/qa/evidence.ts#L79-L88)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **minErrorStatus** | number | optional |
| **ignoreUrlPatterns** | `(string \| RegExp)[]` | optional |
| **ignoreConsolePatterns** | `(string \| RegExp)[]` | optional |
| **fetchImpl** | same type as `fetch` | optional |

### `QaCollectOptions` *(Data Shape)* · [evidence.ts:90–99](../../../../../packages/vibestack/src/qa/evidence.ts#L90-L99)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **storyId** | text | optional |
| **status** | "pass" or "fail" | optional |
| **checkOverflow** | yes/no flag | optional |
| **captureAriaSnapshot** | yes/no flag | optional |
| **screenshotPath** | text | optional |
| **emulatorOrigins** | list of text | optional |
| **emulatorNamespace** | text | optional |
| **notes** | list of text | optional |

### `QaProbeHandle` *(Data Shape)* · [evidence.ts:101–108](../../../../../packages/vibestack/src/qa/evidence.ts#L101-L108)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **consoleErrors** | list of `QaConsoleError` | required, read-only |
| **pageErrors** | list of text | required, read-only |
| **failedRequests** | list of `QaFailedRequest` | required, read-only |
| **reset** | nothing | required |
| **collect** | async `QaEvidenceBundle` | required |
| **detach** | nothing | required |

### `StoryFlow` *(Data Shape)* · [evidence.ts:110–115](../../../../../packages/vibestack/src/qa/evidence.ts#L110-L115)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **title** | text | required |
| **stories** | `[string, ...string[]]` | required |
| **run** | async completion or nothing | required |

### `WrittenEvidenceBundle` *(Data Shape)* · [evidence.ts:403–407](../../../../../packages/vibestack/src/qa/evidence.ts#L403-L407)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **evidenceDir** | text | required |
| **summaryPath** | text | required |
| **bundle** | `QaEvidenceBundle` | required |

## Behavior

### `OVERFLOW_CHECK_SCRIPT`

Self-contained browser JS snippet detecting horizontal viewport overflow and clipped text elements. Pass to `page.evaluate(OVERFLOW_CHECK_SCRIPT)`.

*Returns `"(() => {\n const findings = [];\n const vw = window.innerWidth || document.documentElement.clientWidth || 0;\n const docOverflow = document.documentElement.scrollWidth - vw;\n if…`.*

Sets the overflow check script (`OVERFLOW_CHECK_SCRIPT`) to ``(() => { const findings = []; const vw = window.innerWidth || document.documentEle…`.

*Source: [evidence.ts:121–213](../../../../../packages/vibestack/src/qa/evidence.ts#L121-L213)*

### `matchesAny(value, patterns)`

*Takes `value` (text) and `patterns` (optional `(string | RegExp)[]`); returns yes/no flag.*

Returns false if `!patterns?.length`, then checks whether any item in the patterns satisfies `{ if (typeof pattern` is `"string") return valu…`.

*Source: [evidence.ts:215–222](../../../../../packages/vibestack/src/qa/evidence.ts#L215-L222)*

### `attachQaProbes(page, options?)`

Attach `pageerror`, `console` (`error`), and `response` (`status >= 400`) probes to any Playwright-compatible page and expose `collect(...)` and `detach()`.

*Takes `page` (`QaPageLike`) and optional `options` (`QaProbeOptions`); returns `QaProbeHandle`.*

- Sets the minimum status to the options' minimum error status (falling back to 400).
- Sets the fetch impl to the options' fetch impl (falling back to the global this' fetch).
- Sets the console errors to an empty list.
- Sets the page errors to an empty list.
- Sets the failed requests to an empty list.
- Helper **`onPageError(error)`** — Sets the message to whether `error.stack` or `error.message` when `error instanceof Error`, otherwise `String(error)`, then appends `redactStringSecrets(message)` to the page errors.
- Helper **`onConsole(message)`:**
  - Returns if `message.type()` is not "error".
  - Calls `message.text()`.
  - Returns if `matchesAny(text, options.ignoreConsolePatterns)`.
  - Calls `message.location?.()`.
  - Appends an object containing `text` and `url` to the console errors.
- Helper **`onResponse(response)`:**
  - Calls `response.status()`.
  - Returns if the status is below the minimum status.
  - Calls `response.url()`.
  - Returns if `matchesAny(rawUrl, options.ignoreUrlPatterns)`.
  - Calls `response.request?.()`.
  - Calls `response.statusText?.()`.
  - Calls `req?.method?.()`.
  - Calls `req?.resourceType?.()`.
  - Appends an object containing `url` and `status` to the failed requests.
- Calls `page.on("pageerror", onPageError)`.
- Calls `page.on("console", onConsole)`.
- Calls `page.on("response", onResponse)`.
- Helper **`detach()`:**
  - Sets the remove to `page.off?.bind(page)` (falling back to `page.removeListener?.bind(page)`).
  - Returns if the remove is missing.
  - Calls `remove("pageerror", onPageError)`.
  - Calls `remove("console", onConsole)`.
  - Calls `remove("response", onResponse)`.
- Helper **`collect(collectOptions)`:**
  - Sets the notes to `[...(collectOptions.notes ?? [])]`.
  - Sets the overflow findings to an empty list.
  - Sets the aria snapshot to nothing (`undefined`).
  - Sets the emulator requests to nothing (`undefined`).
  - When `collectOptions.checkOverflow` and `page.evaluate`:
    - Tries the following:
      - Awaits `page.evaluate<QaOverflowFinding[]>(OVERFLOW_CHECK_SCRIPT)`.
      - If the result is an array, updates the overflow findings to the result.
      If `error (error)` occurs:
        - Appends ``overflow check failed: ${error instanceof Error ? error.me…` to the notes.
  - When `collectOptions.captureAriaSnapshot` and `page.locator`:
    - Tries the following:
      - Awaits `page.locator("body").ariaSnapshot?.()`.
      - If the snapshot is a string, updates the aria snapshot to the snapshot.
      If `error (error)` occurs:
        - Appends ``aria snapshot failed: ${error instanceof Error ? error.mes…` to the notes.
  - Sets the captured screenshot path to nothing (`undefined`).
  - When `collectOptions.screenshotPath` and `page.screenshot`:
    - Tries the following:
      - Awaits `page.screenshot({ path: collectOptions.screenshotPath, fullPage: true })`.
      - Updates the captured screenshot path to the collect options' screenshot path.
      If `error (error)` occurs:
        - Appends ``screenshot failed: ${error instanceof Error ? error.messag…` to the notes.
  - When `collectOptions.emulatorOrigins?.length` and the fetch impl exists:
    - Updates the emulator requests to an empty list.
    - Trims whitespace from `collectOptions.emulatorNamespace`.
    - Walks through each origin in the collect options' emulator origins:
      - Strips trailing slashes from the origin.
      - Sets the request URL to ``${cleanOrigin}/__control/requests?namespace=${encodeURIComponent(ns)}`` when the ns exists, otherwise ``${c…`.
      - Tries the following:
        - Awaits `fetchImpl(reqUrl, { ...(ns ? { headers: { "x-vibestack-namespace": ns } } : {}), signal…`.
        - When the response's ok is missing:
          - Appends an object containing `origin`, `requests`, and `error` to the emulator requests.
          - Skips to the next iteration.
        - Awaits `response.json()`.
        - Sets the list to the payload when the payload is an array, otherwise whether the payload exists and the payload is an object and `"reque…`.
        - Appends an object containing `origin` and `requests` to the emulator requests.
        If `error (error)` occurs:
          - Appends an object containing `origin`, `requests`, and `error` to the emulator requests.
  - Sets the inferred status to the collect options' status (falling back to whether `(consoleErrors.length || pageErrors.length || failedReques…`).
  - Calls `page.url?.()`.
  - Sets the bundle to an object containing `storyId`, `status`, and `timestamp`.
  - Delegates to `redactPayload(bundle)`.
- **`reset()`:**
  - Updates `consoleErrors.length = 0`.
  - Updates `pageErrors.length = 0`.
  - Updates `failedRequests.length = 0`.

*Source: [evidence.ts:228–387](../../../../../packages/vibestack/src/qa/evidence.ts#L228-L387)*

### `sanitizeSlug(slug)`

*Takes `slug` (text); returns text.*

- Calls `slug .replaceAll("\\", "/") .replace(/[^a-zA-Z0-9_-]+/g, "-") .replace(/^-+|-+$/g, "")`.
- Returns "story" if the cleaned is missing.
- Returns the cleaned if the cleaned's length is at most the maximum slug length (`MAX_SLUG_LENGTH`).
- Calls `createHash("sha256").update(slug).digest("hex").slice(0, 8)`.
- Calls `cleaned.slice(0, MAX_SLUG_LENGTH - 9).replace(/-+$/, "")`.
- Returns ``${prefix}-${suffix}``.

*Source: [evidence.ts:391–401](../../../../../packages/vibestack/src/qa/evidence.ts#L391-L401)*

### `writeEvidenceBundle(root, storySlug, bundle)`

Redact any sensitive tokens/headers/query params from `bundle` and write `.cache/qa/evidence/<storySlug>/summary.json`.

*Takes `root` (text), `storySlug` (text), and `bundle` (`QaEvidenceBundle`); returns `WrittenEvidenceBundle`.*

- Calls `sanitizeSlug(storySlug)`.
- Builds a temporary path alongside the destination.
- Resolves path from `evidenceRoot` / `safeSlug`.
- Computes relative path from `evidenceRoot` to `evidenceDir`.
- Throws an error (`invalid story slug for evidence bundle: ${storySlug}`) if the direction is missing or the direction is "." or the direction starts with ".." or the direction is absolute.
- Builds a temporary path alongside the destination.
- Calls `redactPayload(bundle)`.
- Calls `assertNoSecrets(redacted, `evidence bundle for ${storySlug}`)`.
- Calls `writeWhole(summaryPath, `${JSON.stringify(redacted, null, 2)}\n`)`.
- Returns `{ evidenceDir, summaryPath, bundle: redacted }`.

*Source: [evidence.ts:413–426](../../../../../packages/vibestack/src/qa/evidence.ts#L413-L426)*

### `defineStoryFlow(flow)`

Declare a typed story-linked QA flow bound to one or more canonical spec stories.

*Takes `flow` (`StoryFlow<TContext>`); returns `StoryFlow<TContext>`.*

```mermaid
flowchart TD
    s1(["defineStoryFlow"])
    s2{"!flow.id.trim()?"}
    s1 --> s2
    s3["Fail: an error (defineStoryFlow: flow.id mu…"]
    s2 -- "Yes" --> s3
    s4{"!flow.title.trim()?"}
    s2 --> s4
    s5["Fail: an error (defineStoryFlow: flow.title…"]
    s4 -- "Yes" --> s5
    s6{"the flow's stories is not an array or the f…?"}
    s4 --> s6
    s7["Fail: an error"]
    s6 -- "Yes" --> s7
    s8{"the flow's run is not a function?"}
    s6 --> s8
    s9["Fail: an error (defineStoryFlow: flow.run m…"]
    s8 -- "Yes" --> s9
    s10(["Return flow"])
    s8 --> s10
```

- Throws an error ("defineStoryFlow: flow.id must be non-empty") if `!flow.id.trim()`.
- Throws an error ("defineStoryFlow: flow.title must be non-empty") if `!flow.title.trim()`.
- Throws an error if the flow's stories is not an array or the flow's stories is empty or `flow.stories.some((s) => typeof s !== "string" || !s.trim())`.
- Throws an error ("defineStoryFlow: flow.run must be a function") if the flow's run is not a function.
- Returns the flow.

*Source: [evidence.ts:429–437](../../../../../packages/vibestack/src/qa/evidence.ts#L429-L437)*
