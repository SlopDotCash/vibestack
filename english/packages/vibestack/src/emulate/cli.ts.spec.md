# Module Specification: `cli.ts`

- **Source:** `packages/vibestack/src/emulate/cli.ts` (TypeScript, rev `8be85e1e7d56`)
- **Coverage:** 20 explained · 0 partial · 0 opaque (20 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `EmulateCliIo` | readonly `stdout?: (chunk: string) => void`, readonly `stderr?: (chunk: string) => void`, readonly `fetchImpl?: typeof fetch` — *Intent: Injectable I/O hooks for testing {@link runEmulateCommand} cleanly.* | `cli.ts:L31-L35` |
| class | `CliUsageError` | extends Error | `cli.ts:L69-L74` |
| interface | `ParsedFlags` | readonly `positionals: string[]`, readonly `booleans: Set<string>`, readonly `values: Map<string, string[]>` | `cli.ts:L76-L80` |

## Behaviors

### `EMULATE_USAGE` (exported value)

- **Contract (declared/inferred):** Returns `"usage: vibestack emulate <command> [options]\n\nManage, audit, capture, and verify stateful external-service emulators.\n\nCommands:\n audit [--manifest <path>] [--json]\n Scan s…`

**Execution sequence:**
1. Sets `EMULATE_USAGE` to ``usage: vibestack emulate <command> [options] Manage, audit, capture, and verify st…`.

<details>
<summary>Details & Provenance (`cli.ts:L37-L67`, status: explained)</summary>

- Raw return type: `"usage: vibestack emulate <command> [options]\n\nManage, audit, capture, and verify stateful external-service emulators.\n\nCommands:\n audit [--manifest <path>] [--json]\n Scan s…`
- Source span: `packages/vibestack/src/emulate/cli.ts:37-67` (offsets `896..2758`, hash `15fb675f5429`)

</details>

### `parseFlags` (function)

- **Inputs:** `args: readonly string[]`
- **Contract (declared/inferred):** Returns `ParsedFlags`

**Execution sequence:**
1. Sets `positionals` to `[]`.
2. Sets `booleans` to `new Set<string>()`.
3. Sets `values` to `new Map<string, string[]>()`.
4. Sets `pushValue` to `(key: string, val: string): void => { const list = values.get(key) ?? []; list.push…`.
5. **Loops (for)** over `let i = 0; i < args.length; i += 1`:
   1. Sets `arg` to `args[i]`.
   2. **If** `arg === "--"`:
      1. Calls `positionals.push(...args.slice(i + 1))`.
      2. **[Opaque expression]** `break;` (`cli.ts:L120`).
   3. **If** `arg.startsWith("--")`:
      1. Stores as `stripped`: Calls `arg.slice(2)`.
      2. Stores as `eq`: Calls `stripped.indexOf("=")`.
      3. **If** `eq >= 0`:
         1. Stores as `key`: Calls `stripped.slice(0, eq)`.
         2. Stores as `val`: Calls `stripped.slice(eq + 1)`.
         3. **If** `!VALUE_FLAGS.has(key)`:
            1. **Throws** `new CliUsageError(`unknown option: --${key}`)`.
         4. Calls `pushValue(key, val)`.
         **Otherwise:**
            1. **If** `VALUE_FLAGS.has(stripped)`:
               1. Sets `next` to `args[i + 1]`.
               2. **If** `next === undefined`:
                  1. **Throws** `new CliUsageError(`--${stripped} requires a value`)`.
               3. Calls `pushValue(stripped, next)`.
               4. Mutates state: i += 1.
               **Otherwise:**
                  1. **If** `BOOLEAN_FLAGS.has(stripped)`:
                     1. Calls `booleans.add(stripped)`.
                     **Otherwise:**
                        1. **Throws** `new CliUsageError(`unknown option: --${stripped}`)`.
      4. **[Opaque expression]** `continue;` (`cli.ts:L142`).
   4. **If** `arg === "-h"`:
      1. Calls `booleans.add("help")`.
      2. **[Opaque expression]** `continue;` (`cli.ts:L146`).
   5. **If** `arg.startsWith("-")`:
      1. **Throws** `new CliUsageError(`unknown option: ${arg}`)`.
   6. Calls `positionals.push(arg)`.
6. Returns `{ positionals, booleans, values }`.

<details>
<summary>Details & Provenance (`cli.ts:L105-L154`, status: explained)</summary>

- Raw return type: `ParsedFlags`
- Source span: `packages/vibestack/src/emulate/cli.ts:105-154` (offsets `3319..4824`, hash `baf083a9c39d`)

</details>

### `getFlag` (function)

- **Inputs:** `parsed: ParsedFlags`, `name: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `list`: Calls `parsed.values.get(name)`.
2. Returns `list && list.length > 0 ? list[list.length - 1] : undefined`.

<details>
<summary>Details & Provenance (`cli.ts:L156-L159`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/cli.ts:156-159` (offsets `4826..5011`, hash `de589e307bc2`)

</details>

### `twinBaseUrl` (function)

- **Inputs:** `root: string`, `parsed: ParsedFlags`, `manifestPath: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `service`: Calls `getFlag(parsed, "service")`.
2. Stores as `url`: Calls `getFlag(parsed, "url")`.
3. **If** `url !== undefined`:
   1. **If** `service !== undefined`:
      1. **Throws** `new CliUsageError("twins takes either --url or --service")`.
   2. Returns `url`.
4. Stores as `entries`: Calls `loadManifest(root, manifestPath).entries.filter((entry) => service === undefined ? entr…`.
5. **If** `entries.length > 1`:
   1. **Throws** `new CliUsageError("Select one website emulator with --service <name>")`.
6. Sets `entry` to `entries[0]`.
7. **If** `!entry`:
   1. **If** `service !== undefined || parsed.values.has("manifest")`:
      1. **Throws** `new Error(`No matching website emulator in ${manifestPath}`)`.
   2. Returns `undefined`.
8. Sets `configured` to `process.env[entry.baseUrlEnv]`.
9. **If** `configured !== undefined`:
   1. Returns `configured`.
10. **If** `!entry.port`:
   1. **Throws** `new Error(`Set ${entry.baseUrlEnv} or configure a port for "${entry.service}"`)`.
11. Returns ``http://127.0.0.1:${entry.port}``.

<details>
<summary>Details & Provenance (`cli.ts:L161-L184`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/cli.ts:161-184` (offsets `5013..6139`, hash `b56853c3473c`)

</details>

### `getAllFlags` (function)

- **Inputs:** `parsed: ParsedFlags`, `name: string`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Returns `parsed.values.get(name) ?? []`.

<details>
<summary>Details & Provenance (`cli.ts:L186-L188`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/vibestack/src/emulate/cli.ts:186-188` (offsets `6141..6259`, hash `ddc491250c33`)

</details>

### `parseHeaderFlags` (function)

- **Inputs:** `rawHeaders: readonly string[]`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Sets `out` to `{}`.
2. **Loops (for-of)** over `const raw of rawHeaders`:
   1. Stores as `colon`: Calls `raw.indexOf(":")`.
   2. **If** `colon <= 0`:
      1. **Throws** `new Error('Invalid --header flag: expected "Key: Value"')`.
   3. Stores as `key`: Calls `raw.slice(0, colon).trim()`.
   4. Stores as `val`: Calls `raw.slice(colon + 1).trim()`.
   5. **If** `!key`:
      1. **Throws** `new Error("Invalid --header flag: header name cannot be empty")`.
   6. Mutates state: out[key] = val.
3. Returns `out`.

<details>
<summary>Details & Provenance (`cli.ts:L190-L201`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/emulate/cli.ts:190-201` (offsets `6261..6754`, hash `28d57de2ac6d`)

</details>

### `parseBodyFlag` (function)

- **Inputs:** `raw: string | undefined`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `raw === undefined || raw.trim() === ""`:
   1. Returns `undefined`.
2. Returns result of: Calls `tryParseJsonHeuristic(raw, { primitives: true })`.

<details>
<summary>Details & Provenance (`cli.ts:L203-L206`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/emulate/cli.ts:203-206` (offsets `6756..6939`, hash `cd4f41367aec`)

</details>

### `sanitizeFilenameSegment` (function)

- **Inputs:** `input: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `input .toLowerCase() .replace(/[^a-z0-9]+/g, "-") .replace(/^-+|-+$/g, "") || "root"`.

<details>
<summary>Details & Provenance (`cli.ts:L208-L215`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/cli.ts:208-215` (offsets `6941..7123`, hash `685bbaaa4bcd`)

</details>

### `defaultCaptureFile` (function)

- **Inputs:** `service: string`, `method: string`, `rawUrl: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `pathSlug` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Sets `parsed` to `new URL(rawUrl)`.
   2. Mutates state: pathSlug = sanitizeFilenameSegment(parsed.pathname).
   **On failure** (`any exception`):
      1. Mutates state: pathSlug = "endpoint".
3. Returns result of: Calls `path.posix.join("emulators", "captures", sanitizeFilenameSegment(service), `${method.to…`.

<details>
<summary>Details & Provenance (`cli.ts:L217-L226`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/cli.ts:217-226` (offsets `7125..7510`, hash `9e17c6bb3c3d`)

</details>

### `resolveEmulatorTarget` (function)

- **Inputs:** `emulatorUrl: string`, `explicitPath: string | undefined`, `captureUrl: string`
- **Contract (declared/inferred):** Returns `{ readonly origin: string; readonly requestPath: string; }`

**Execution sequence:**
1. Sets `parsedEmu` to `new URL(emulatorUrl)`.
2. Sets `origin` to `parsedEmu.origin`.
3. **If** `explicitPath`:
   1. Returns `{ origin, requestPath: explicitPath.startsWith("/") ? explicitPath : `/${explicitPath}` }`.
4. **If** `parsedEmu.pathname && parsedEmu.pathname !== "/"`:
   1. Returns `{ origin, requestPath: `${parsedEmu.pathname}${parsedEmu.search}` }`.
5. **Runs protected scope** with failure handling:
   1. Sets `parsedCapture` to `new URL(captureUrl)`.
   2. Returns `{ origin, requestPath: `${parsedCapture.pathname}${parsedCapture.search}` }`.
   **On failure** (`any exception`):
      1. Returns `{ origin, requestPath: "/" }`.

<details>
<summary>Details & Provenance (`cli.ts:L228-L247`, status: explained)</summary>

- Raw return type: `{ readonly origin: string; readonly requestPath: string; }`
- Source span: `packages/vibestack/src/emulate/cli.ts:228-247` (offsets `7512..8236`, hash `ac10f1f35a25`)

</details>

### `envNameForService` (function)

- **Inputs:** `service: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${service.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}_BASE_URL``.

<details>
<summary>Details & Provenance (`cli.ts:L249-L251`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/cli.ts:249-251` (offsets `8238..8367`, hash `625e9adc95bb`)

</details>

### `collectCaptureFiles` (function)

- **Inputs:** `dirPath: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. Sets `walk` to `(dir: string): void => { for (const entry of fs.readdirSync(dir, { withFileTypes: t…`.
3. Calls `walk(dirPath)`.
4. Returns result of: Calls `out.sort()`.

<details>
<summary>Details & Provenance (`cli.ts:L253-L264`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/emulate/cli.ts:253-264` (offsets `8369..8786`, hash `27709ba5ebe0`)

</details>

### `loadAndValidateCapture` (function)

- **Inputs:** `filePath: string`, `displayLabel: string`
- **Contract (declared/inferred):** Returns `CapturedExchange`

**Execution sequence:**
1. Sets `raw` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: raw = JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown.
   **On failure** (`error (error)`):
      1. **Throws** `new Error( `Invalid capture JSON (${displayLabel}): ${error instanceof Error ? …`.
3. Returns result of: Calls `validateCapturedExchange(raw, displayLabel)`.

<details>
<summary>Details & Provenance (`cli.ts:L266-L277`, status: explained)</summary>

- Raw return type: `CapturedExchange`
- Source span: `packages/vibestack/src/emulate/cli.ts:266-277` (offsets `8788..9214`, hash `593009aa6312`)

</details>

### `runVerifySubcommand` (function)

- **Inputs:** `parsed: ParsedFlags`, `resolvedRoot: string`, `manifestPath: string`, `json: boolean`, `out: (line: string) => void`, `fetchImpl?: typeof fetch`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `service`: Calls `getFlag(parsed, "service")`.
2. Stores as `captureFlag`: Calls `getFlag(parsed, "capture")`.
3. Stores as `emulatorUrl`: Calls `getFlag(parsed, "emulator-url")`.
4. **If** `!service`:
   1. **Throws** `new Error("verify requires --service <name>")`.
5. **If** `!captureFlag`:
   1. **Throws** `new Error("verify requires --capture <file|dir>")`.
6. **If** `!emulatorUrl`:
   1. **Throws** `new Error("verify requires --emulator-url <url>")`.
7. Stores as `captureAbs`: Calls `path.resolve(resolvedRoot, captureFlag)`.
8. Stores as `captureStat`: Calls `fs.statSync(captureAbs, { throwIfNoEntry: false })`.
9. **If** `!captureStat`:
   1. **Throws** `new Error(`Capture path not found: ${captureFlag}`)`.
10. Stores as `isDir`: Calls `captureStat.isDirectory()`.
11. Sets `captureFiles` to `isDir ? collectCaptureFiles(captureAbs) : [captureAbs]`.
12. **If** `captureFiles.length === 0`:
   1. **Throws** `new Error(`No capture JSON files found in directory: ${captureFlag}`)`.
13. Stores as `explicitPath`: Calls `getFlag(parsed, "path")`.
14. Stores as `explicitMethod`: Calls `getFlag(parsed, "method")`.
15. Stores as `headers`: Calls `parseHeaderFlags(getAllFlags(parsed, "header"))`.
16. Stores as `body`: Calls `parseBodyFlag(getFlag(parsed, "body"))`.
17. Stores as `ignoreKeys`: Calls `getAllFlags(parsed, "ignore-key")`.
18. Stores as `allowExtraKeys`: Calls `parsed.booleans.has("allow-extra-keys")`.
19. Sets `runs` to `[]`.
20. **Loops (for-of)** over `const fileAbs of captureFiles`:
   1. Sets `displayLabel` to `path.relative(resolvedRoot, fileAbs).split(path.sep).join("/") || captureFlag`.
   2. Stores as `realCapture`: Calls `loadAndValidateCapture(fileAbs, displayLabel)`.
   3. Stores as `{ origin, requestPath }`: Calls `resolveEmulatorTarget( emulatorUrl, explicitPath, realCapture.request.url, )`.
   4. Stores as `method`: Calls `(explicitMethod ?? realCapture.request.method ?? "GET").toUpperCase()`.
   5. Stores as `parity`: Awaits `verifyEmulatorParity({ realCapture, emulatorOrigin: origin, path: requestPath, method, …`.
   6. Calls `runs.push({ file: displayLabel, method, requestPath, parity })`.
21. Stores as `allOk`: Calls `runs.every((r) => r.parity.ok)`.
22. Sets `latestVerifiedAt` to `runs[runs.length - 1]!.parity.verifiedAt`.
23. Sets `stampedEntry` to `undefined`.
24. Sets `manifestWarning` to `undefined`.
25. **If** `allOk`:
   1. Stores as `manifest`: Calls `loadManifest(resolvedRoot, manifestPath)`.
   2. Stores as `existing`: Calls `manifest.entries.find((e) => e.service === service)`.
   3. Sets `files` to `existing?.files ?? []`.
   4. **If** `files.length === 0`:
      1. Mutates state: manifestWarning = `not stamped verified in ${manifestPath}: emulator entry "$….
      **Otherwise:**
         1. Stores as `contractHash`: Calls `computeContractHash(resolvedRoot, files)`.
         2. Stores as `newEndpoints`: Calls `runs.map((r) => `${r.method} ${r.requestPath.split("?")[0]}`)`.
         3. Stores as `endpoints`: Calls `[...new Set([...(existing?.verifiedEndpoints ?? []), ...newEndpoints])].sort()`.
         4. Stores as `defaultCapturesDir`: Calls `path .relative(resolvedRoot, isDir ? captureAbs : path.dirname(captureAbs)) .split(path…`.
         5. Mutates state: stampedEntry = { service, kind: existing?.kind ?? "http", provider: existi….
         6. Calls `saveManifest(resolvedRoot, upsertManifestEntry(manifest, stampedEntry), manifestPath)`.
26. **If** `!isDir`:
   1. Sets `single` to `runs[0]`.
   2. **If** `json`:
      1. Calls `out( JSON.stringify( { ok: single.parity.ok, service, emulatorUrl: single.parity.emulat…`.
      **Otherwise:**
         1. **If** `single.parity.ok`:
            1. Calls `out(`✓ Verified ${service} (${single.method} ${single.requestPath}) against ${captureFl…`.
            2. **If** `stampedEntry`:
               1. Calls `out(` stamped verified in ${manifestPath} (contractHash: ${stampedEntry.contractHash.sl…`.
               **Otherwise:**
                  1. **If** `manifestWarning`:
                     1. Calls `out(` note: ${manifestWarning}`)`.
            **Otherwise:**
               1. Calls `out(`✗ Parity mismatch for ${service} (${single.method} ${single.requestPath}):`)`.
               2. **Loops (for-of)** over `const issue of single.parity.issues`:
                  1. Calls `out(` - ${issue.message}`)`.
   3. Returns `single.parity.ok ? 0 : 1`.
27. Stores as `allIssues`: Calls `runs.flatMap((r) => r.parity.issues.map((issue) => ({ ...issue, file: r.file })))`.
28. **If** `json`:
   1. Calls `out( JSON.stringify( { ok: allOk, service, captureDir: path.relative(resolvedRoot, capt…`.
   **Otherwise:**
      1. **Loops (for-of)** over `const r of runs`:
         1. **If** `r.parity.ok`:
            1. Calls `out(`✓ Verified ${service} (${r.method} ${r.requestPath}) against ${r.file}`)`.
            **Otherwise:**
               1. Calls `out(`✗ Parity mismatch for ${service} (${r.method} ${r.requestPath}) [${r.file}]:`)`.
               2. **Loops (for-of)** over `const issue of r.parity.issues`:
                  1. Calls `out(` - ${issue.message}`)`.
      2. **If** `allOk`:
         1. **If** `stampedEntry`:
            1. Calls `out( ` stamped verified in ${manifestPath} (${runs.length} captures, contractHash: ${st…`.
            **Otherwise:**
               1. **If** `manifestWarning`:
                  1. Calls `out(` note: ${manifestWarning}`)`.
29. Returns `allOk ? 0 : 1`.

<details>
<summary>Details & Provenance (`cli.ts:L279-L466`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/emulate/cli.ts:279-466` (offsets `9216..16225`, hash `8bc6a35d7435`)

</details>

### `runEmulateCommand` (exported function)

- **Inputs:** `args: readonly string[]`, `root: string`, `io?: EmulateCliIo`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Sets `writeOut` to `io?.stdout ?? ((text: string) => { process.stdout.write(text); })`.
2. Sets `writeErr` to `io?.stderr ?? ((text: string) => { process.stderr.write(text); })`.
3. Sets `out` to `(line: string): void => { writeOut(`${line}\n`); }`.
4. Sets `err` to `(line: string): void => { writeErr(`${line}\n`); }`.
5. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
6. Sets `[subcommand, ...rest]` to `args`.
7. **If** `!subcommand || subcommand === "--help" || subcommand === "-h" || subcommand ===…`:
   1. Calls `out(EMULATE_USAGE)`.
   2. Returns `0`.
8. Sets `fail` to `(error: unknown, json: boolean, exitCode = 1): number => { const message = redactSt…`.
9. Stores as `wantsJson`: Calls `rest.includes("--json")`.
10. Sets `parsed` to `undefined`.
11. **Runs protected scope** with failure handling:
   1. Mutates state: parsed = parseFlags(rest).
   **On failure** (`error (error)`):
      1. Returns result of: Calls `fail(error, wantsJson, error instanceof CliUsageError ? 2 : 1)`.
12. **If** `parsed.booleans.has("help")`:
   1. Calls `out(EMULATE_USAGE)`.
   2. Returns `0`.
13. Stores as `json`: Calls `parsed.booleans.has("json")`.
14. Sets `manifestPath` to `getFlag(parsed, "manifest") ?? DEFAULT_MANIFEST_PATH`.
15. **Runs protected scope** with failure handling:
   1. **If** `subcommand === "audit"`:
      1. Stores as `audit`: Calls `auditExternalServices(resolvedRoot, { manifestPath })`.
      2. **If** `json`:
         1. Calls `out(JSON.stringify(audit, null, 2))`.
         **Otherwise:**
            1. Calls `out(`External service audit (${audit.scannedFiles} src files scanned):`)`.
            2. **If** `audit.services.length === 0`:
               1. Calls `out(" No external services detected.")`.
            3. **Loops (for-of)** over `const svc of audit.covered`:
               1. Sets `status` to `svc.manifestEntry?.effectiveStatus ?? "unknown"`.
               2. Calls `out(` ✓ ${svc.service} (${status}, ${svc.references.length} ref${svc.references.length …`.
            4. **Loops (for-of)** over `const svc of audit.uncovered`:
               1. Sets `first` to `svc.references[0]`.
               2. Sets `where` to `first ? ` — e.g. ${first.file}:${first.line} (${first.kind}: ${first.value})` : ""`.
               3. Calls `out(` ✗ ${svc.service} (uncovered${where})`)`.
            5. **If** `audit.uncovered.length > 0`:
               1. Calls `out(`\n${audit.uncovered.length} uncovered external service(s). Register emulators in $…`.
      3. Returns `audit.ok ? 0 : 1`.
   2. **If** `subcommand === "status"`:
      1. Stores as `strictVerified`: Calls `parsed.booleans.has("strict-verified")`.
      2. Stores as `manifest`: Calls `loadManifest(resolvedRoot, manifestPath)`.
      3. Stores as `status`: Calls `resolveManifestStatus(resolvedRoot, manifest, manifestPath)`.
      4. Sets `hasWarnings` to `status.summary.unverified > 0 || status.summary.stale > 0`.
      5. Sets `ok` to `!strictVerified || !hasWarnings`.
      6. **If** `json`:
         1. Calls `out( JSON.stringify( { ok, strictVerified, ...status, }, null, 2, ), )`.
         **Otherwise:**
            1. Calls `out( `Emulator status (${status.manifestPath}): ${status.summary.verified} verified, ` …`.
            2. **If** `status.entries.length === 0`:
               1. Calls `out(" No emulators registered.")`.
            3. **Loops (for-of)** over `const entry of status.entries`:
               1. Sets `badge` to `entry.effectiveStatus === "verified" ? "✓" : "!"`.
               2. Sets `detail` to `entry.reason ? ` — ${entry.reason}` : entry.verifiedAt ? ` (verified ${entry.verifi…`.
               3. Calls `out(` ${badge} ${entry.service} [${entry.effectiveStatus}] (${entry.provider}, ${entry.…`.
            4. **If** `hasWarnings`:
               1. Calls `out( `\nwarning: ${status.summary.unverified} unverified and ${status.summary.stale} st…`.
      7. Returns `ok ? 0 : 1`.
   3. **If** `subcommand === "twins"`:
      1. **If** `parsed.positionals.length > 1`:
         1. **Throws** `new CliUsageError("twins takes at most one site name")`.
      2. Stores as `result`: Awaits `discoverWebsiteTwins({ baseUrl: twinBaseUrl(resolvedRoot, parsed, manifestPath), run: g…`.
      3. **If** `json`:
         1. Calls `out(JSON.stringify({ ok: true, ...result }, null, 2))`.
         **Otherwise:**
            1. Calls `out(`Website twins for run "${result.run}"`)`.
            2. **Loops (for-of)** over `const site of result.sites`:
               1. Calls `out(` ${site.id} (${site.title})${site.readOnly ? " [read-only]" : ""} ${site.url}`)`.
               2. **If** `site.search`:
                  1. Calls `out(` ${site.search.label} (name=${site.search.field})`)`.
               3. Calls `out(` GET ${site.stateUrl}`)`.
               4. Calls `out(` POST ${site.actionsUrl} ${site.actions.join(", ")}`)`.
               5. Calls `out(` POST ${site.resetUrl}`)`.
      4. Returns `0`.
   4. **If** `subcommand === "capture"`:
      1. Stores as `service`: Calls `getFlag(parsed, "service")`.
      2. Stores as `url`: Calls `getFlag(parsed, "url")`.
      3. **If** `!service`:
         1. **Throws** `new Error("capture requires --service <name>")`.
      4. **If** `!url`:
         1. **Throws** `new Error("capture requires --url <url>")`.
      5. Stores as `method`: Calls `(getFlag(parsed, "method") ?? "GET").toUpperCase()`.
      6. Stores as `headers`: Calls `parseHeaderFlags(getAllFlags(parsed, "header"))`.
      7. Stores as `body`: Calls `parseBodyFlag(getFlag(parsed, "body"))`.
      8. Sets `outRel` to `getFlag(parsed, "out") ?? defaultCaptureFile(service, method, url)`.
      9. Stores as `outAbs`: Calls `path.resolve(resolvedRoot, outRel)`.
      10. Stores as `exchange`: Awaits `captureExchange({ method, url, headers, body, fetchImpl: io?.fetchImpl, })`.
      11. Calls `saveCapture(outAbs, exchange)`.
      12. Sets `result` to `{ ok: true, service, outFile: path.relative(resolvedRoot, outAbs).split(path.sep).j…`.
      13. **If** `json`:
         1. Calls `out(JSON.stringify(result, null, 2))`.
         **Otherwise:**
            1. Calls `out(`✓ Captured ${method} ${exchange.request.url} -> HTTP ${exchange.response.status} (…`.
            2. Calls `out(` wrote redacted contract capture to ${result.outFile}`)`.
      14. Returns `0`.
   5. **If** `subcommand === "verify"`:
      1. Returns result of: Awaits `runVerifySubcommand(parsed, resolvedRoot, manifestPath, json, out, io?.fetchImpl)`.
   6. **If** `subcommand === "start" || subcommand === "stop"`:
      1. Sets `service` to `getFlag(parsed, "service") ?? parsed.positionals[0]`.
      2. Stores as `timeoutRaw`: Calls `getFlag(parsed, "timeout")`.
      3. Sets `timeoutMs` to `undefined`.
      4. **If** `timeoutRaw !== undefined`:
         1. Stores as `parsedTimeout`: Calls `Number.parseInt(timeoutRaw, 10)`.
         2. **If** `!Number.isFinite(parsedTimeout) || parsedTimeout <= 0`:
            1. **Throws** `new CliUsageError(`--timeout must be a positive integer (got ${timeoutRaw})`)`.
         3. Mutates state: timeoutMs = parsedTimeout.
      5. **If** `subcommand === "start"`:
         1. Stores as `started`: Awaits `startEmulators(resolvedRoot, { service, manifestPath, timeoutMs, fetchImpl: io?.fetchIm…`.
         2. **If** `json`:
            1. Calls `out(JSON.stringify({ ok: true, started }, null, 2))`.
            **Otherwise:**
               1. **Loops (for-of)** over `const proc of started`:
                  1. Sets `verb` to `proc.alreadyRunning ? "Already running" : "Started"`.
                  2. Sets `where` to `proc.url ? ` at ${proc.url}` : ""`.
                  3. Calls `out(`✓ ${verb} ${proc.service} (pid ${proc.pid}${where}) [${proc.baseUrlEnv}]`)`.
         3. Returns `0`.
      6. Stores as `stopped`: Awaits `stopEmulators(resolvedRoot, { service, timeoutMs })`.
      7. **If** `json`:
         1. Calls `out(JSON.stringify({ ok: true, stopped }, null, 2))`.
         **Otherwise:**
            1. **If** `stopped.length === 0`:
               1. Calls `out("No running emulators to stop.")`.
               **Otherwise:**
                  1. **Loops (for-of)** over `const item of stopped`:
                     1. **If** `item.wasRunning`:
                        1. Calls `out(`✓ Stopped ${item.service} (pid ${item.pid})`)`.
                        **Otherwise:**
                           1. **If** `item.stopped`:
                              1. Calls `out(`- Cleaned stale state for ${item.service}`)`.
                              **Otherwise:**
                                 1. Calls `out(`- ${item.service} is not running`)`.
      8. Returns `0`.
   7. **If** `subcommand === "ps"`:
      1. Sets `service` to `getFlag(parsed, "service") ?? parsed.positionals[0]`.
      2. Stores as `status`: Awaits `listEmulatorProcesses(resolvedRoot, { service, fetchImpl: io?.fetchImpl })`.
      3. **If** `json`:
         1. Calls `out( JSON.stringify( { ok: true, total: status.running.length, running: status.running,…`.
         **Otherwise:**
            1. **If** `status.running.length === 0`:
               1. Calls `out("No running emulators.")`.
               **Otherwise:**
                  1. **Loops (for-of)** over `const proc of status.running`:
                     1. Sets `badge` to `proc.healthy ? "✓" : "!"`.
                     2. Sets `where` to `proc.url ? ` ${proc.url}` : ""`.
                     3. Calls `out(` ${badge} ${proc.service} (pid ${proc.pid}${where}) [${proc.baseUrlEnv}]`)`.
      4. Returns `0`.
   **On failure** (`error (error)`):
      1. Returns result of: Calls `fail(error, json, error instanceof CliUsageError ? 2 : 1)`.
16. **If** `json`:
   1. Calls `out(JSON.stringify({ ok: false, error: `unknown emulate command: ${subcommand}` }))`.
   **Otherwise:**
      1. Calls `err(`unknown emulate command: ${subcommand}\n\n${EMULATE_USAGE}`)`.
17. Returns `1`.

<details>
<summary>Details & Provenance (`cli.ts:L468-L722`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/emulate/cli.ts:468-722` (offsets `16227..25758`, hash `f8be090b3711`)

</details>
