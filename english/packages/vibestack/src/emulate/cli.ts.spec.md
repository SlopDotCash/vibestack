# cli.ts

*Source: [packages/vibestack/src/emulate/cli.ts](../../../../../packages/vibestack/src/emulate/cli.ts) · TypeScript · rev `8be85e1e7d56`*

## Overview

```mermaid
flowchart LR
    parseFlags["parseFlags"]
    CliUsageError["CliUsageError"]
    twinBaseUrl["twinBaseUrl"]
    getFlag["getFlag"]
    defaultCaptureFile["defaultCaptureFile"]
    sanitizeFilenameSegment["sanitizeFilenameSegment"]
    runVerifySubcommand["runVerifySubcommand"]
    getAllFlags["getAllFlags"]
    parseHeaderFlags["parseHeaderFlags"]
    parseBodyFlag["parseBodyFlag"]
    loadAndValidateCapture["loadAndValidateCapture"]
    resolveEmulatorTarget["resolveEmulatorTarget"]
    runEmulateCommand["runEmulateCommand"]
    EMULATE_USAGE["EMULATE_USAGE"]
    parseFlags --> CliUsageError
    twinBaseUrl --> getFlag
    twinBaseUrl --> CliUsageError
    defaultCaptureFile --> sanitizeFilenameSegment
    runVerifySubcommand --> getFlag
    runVerifySubcommand --> getAllFlags
    runVerifySubcommand --> parseHeaderFlags
    runVerifySubcommand --> parseBodyFlag
    runVerifySubcommand --> loadAndValidateCapture
    runVerifySubcommand --> resolveEmulatorTarget
    runEmulateCommand --> EMULATE_USAGE
    runEmulateCommand --> parseFlags
    runEmulateCommand --> CliUsageError
    runEmulateCommand --> twinBaseUrl
    runEmulateCommand --> getFlag
    runEmulateCommand --> getAllFlags
    runEmulateCommand --> parseHeaderFlags
    runEmulateCommand --> parseBodyFlag
    runEmulateCommand --> runVerifySubcommand
```

## Data Shapes & Contracts

### `EmulateCliIo` *(Data Shape)* · [cli.ts:31–35](../../../../../packages/vibestack/src/emulate/cli.ts#L31-L35)

Injectable I/O hooks for testing {@link runEmulateCommand} cleanly.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stdout** | function returning nothing | optional, read-only |
| **stderr** | function returning nothing | optional, read-only |
| **fetchImpl** | same type as `fetch` | optional, read-only |

### `ParsedFlags` *(Data Shape)* · [cli.ts:76–80](../../../../../packages/vibestack/src/emulate/cli.ts#L76-L80)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **positionals** | list of text | required, read-only |
| **booleans** | set of text | required, read-only |
| **values** | map from text to list of text | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`CliUsageError`** | class | `extends Error` | [cli.ts:69–74](../../../../../packages/vibestack/src/emulate/cli.ts#L69-L74) |

## Behavior

### `EMULATE_USAGE`

*Returns `"usage: vibestack emulate <command> [options]\n\nManage, audit, capture, and verify stateful external-service emulators.\n\nCommands:\n audit [--manifest <path>] [--json]\n Scan s…`.*

Sets the emulate usage (`EMULATE_USAGE`) to ``usage: vibestack emulate <command> [options] Manage, audit, capture, and verify st…`.

*Source: [cli.ts:37–67](../../../../../packages/vibestack/src/emulate/cli.ts#L37-L67)*

### `parseFlags(args)`

*Takes `args` (list of text); returns `ParsedFlags`.*

```mermaid
flowchart TD
    s1(["parseFlags"])
    s2["Set positionals"]
    s1 --> s2
    s3["Set booleans"]
    s2 --> s3
    s4["Set values"]
    s3 --> s4
    s5["Set pushValue(key, val)"]
    s4 --> s5
    s6["For let i = 0; i args.length; i += 1"]
    s5 --> s6
    s7(["Return { positionals, booleans, values }"])
    s6 --> s7
```

- Sets the positionals to an empty list.
- Sets the booleans to `new Set<string>()`.
- Sets the values to `new Map<string, string[]>()`.
- Helper **`pushValue(key, val)`:**
  - Sets the list to `values.get(key)` (falling back to an empty list).
  - Appends the value to the list.
  - Saves the key in the values.
- For let i = 0; i < args.length; i += 1:
  - Sets the argument to the entry for `i` in args.
  - When the argument is "--":
    - Appends `...args.slice(i + 1)` to the positionals.
    - Exits the loop.
  - When the argument starts with "--":
    - Calls `arg.slice(2)`.
    - Calls `stripped.indexOf("=")`.
    - When the eq is at least 0:
      - Calls `stripped.slice(0, eq)`.
      - Calls `stripped.slice(eq + 1)`.
      - Throws an error (`unknown option: --${key}`) if the value flags (`VALUE_FLAGS`) does not contain the key.
      - Calls `pushValue(key, val)`.
    - Otherwise:
      - When the value flags (`VALUE_FLAGS`) already contains the stripped:
        - Sets the next to the next entry in the arguments.
        - Throws an error (`--${stripped} requires a value`) if the next is missing.
        - Calls `pushValue(stripped, next)`.
        - Updates `i += 1`.
      - Otherwise:
        - When the boolean flags (`BOOLEAN_FLAGS`) already contains the stripped:
          - Adds the stripped to the booleans.
        - Otherwise:
          - Throws an error (`unknown option: --${stripped}`).
    - Skips to the next iteration.
  - When the argument is "-h":
    - Adds "help" to the booleans.
    - Skips to the next iteration.
  - Throws an error (`unknown option: ${arg}`) if the argument starts with "-".
  - Appends the argument to the positionals.
- Returns `positionals`, `booleans`, and `values`.

*Source: [cli.ts:105–154](../../../../../packages/vibestack/src/emulate/cli.ts#L105-L154)*

### `getFlag(parsed, name)`

*Takes `parsed` (`ParsedFlags`) and `name` (text); returns optional text.*

Calls `parsed.values.get(name)`, then returns whether the list exists and the list's length exceeds `0 ? list[list.length - 1] : undefined`.

*Source: [cli.ts:156–159](../../../../../packages/vibestack/src/emulate/cli.ts#L156-L159)*

### `twinBaseUrl(root, parsed, manifestPath)`

*Takes `root` (text), `parsed` (`ParsedFlags`), and `manifestPath` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["twinBaseUrl"])
    s2["getFlag(parsed, service)"]
    s1 --> s2
    s3["getFlag(parsed, url)"]
    s2 --> s3
    s4{"the URL is present?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["Filters loadManifest(root, manifestPath).entr…"]
    s4 --> s6
    s7{"the entries' length exceeds 1?"}
    s6 --> s7
    s8["Fail: an error (Select one website emulator…"]
    s7 -- "Yes" --> s8
    s9["Set entry"]
    s7 --> s9
    s10{"the entry is missing?"}
    s9 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12["Set configured"]
    s10 --> s12
    s13{"the configured is present?"}
    s12 --> s13
    s14["Return configured"]
    s13 -- "Yes" --> s14
    s15{"the entry's port is missing?"}
    s13 --> s15
    s16["Fail: an error (Set ${entry.baseUrlEnv} or …"]
    s15 -- "Yes" --> s16
    s17(["Return http://127.0.0.1:${entry.port}"])
    s15 --> s17
```

- Calls `getFlag(parsed, "service")`.
- Calls `getFlag(parsed, "url")`.
- When the URL is present:
  - Throws an error ("twins takes either --url or --service") if the service is present.
  - Returns the URL.
- Filters `loadManifest(root, manifestPath).entries` to items where `service === undefined ? entry.kind === "website"…`.
- Throws an error ("Select one website emulator with --service <name>") if the entries' length exceeds 1.
- Sets the entry to the first item in the entries.
- When the entry is missing:
  - Throws an error (`No matching website emulator in ${manifestPath}`) if the service is present or the parsed's values already contains "manifest".
  - Returns nothing (`undefined`).
- Sets the configured to `process.env[entry.baseUrlEnv]`.
- Returns the configured if the configured is present.
- Throws an error (`Set ${entry.baseUrlEnv} or configure a port for "${entry.service}"`) if the entry's port is missing.
- Returns ``http://127.0.0.1:${entry.port}``.

*Source: [cli.ts:161–184](../../../../../packages/vibestack/src/emulate/cli.ts#L161-L184)*

### `getAllFlags(parsed, name)`

*Takes `parsed` (`ParsedFlags`) and `name` (text); returns list of text.*

Returns `parsed.values.get(name)` (falling back to an empty list).

*Source: [cli.ts:186–188](../../../../../packages/vibestack/src/emulate/cli.ts#L186-L188)*

### `parseHeaderFlags(rawHeaders)`

*Takes `rawHeaders` (list of text); returns map from text to text.*

```mermaid
flowchart TD
    s1(["parseHeaderFlags"])
    s2["Set out"]
    s1 --> s2
    s3["For each raw in rawHeaders"]
    s2 --> s3
    s4(["Return out"])
    s3 --> s4
```

- Sets the out to an empty object.
- Walks through each raw in the raw headers:
  - Calls `raw.indexOf(":")`.
  - Throws an error ('Invalid --header flag: expected "Key: Value"') if the colon is at most 0.
  - Trims whitespace from `raw.slice(0, colon)`.
  - Trims whitespace from `raw.slice(colon + 1)`.
  - Throws an error ("Invalid --header flag: header name cannot be empty") if the key is missing.
  - Updates `out[key] = val`.
- Returns the out.

*Source: [cli.ts:190–201](../../../../../packages/vibestack/src/emulate/cli.ts#L190-L201)*

### `parseBodyFlag(raw)`

*Takes `raw` (optional text).*

Returns nothing (`undefined`) if the raw is missing or `raw.trim()` is "", then delegates to `tryParseJsonHeuristic(raw, { primitives: true })`.

*Source: [cli.ts:203–206](../../../../../packages/vibestack/src/emulate/cli.ts#L203-L206)*

### `sanitizeFilenameSegment(input)`

*Takes `input` (text); returns text.*

Returns input .toLowerCase() .replace(/[^a-z0-9]+/g, "-") .replace(/^-+|-+$/g, "") || "root.

*Source: [cli.ts:208–215](../../../../../packages/vibestack/src/emulate/cli.ts#L208-L215)*

### `defaultCaptureFile(service, method, rawUrl)`

*Takes `service` (text), `method` (text), and `rawUrl` (text); returns text.*

- Sets the path slug to nothing (`undefined`).
- Tries the following:
  - Sets the parsed to `new URL(rawUrl)`.
  - Updates the path slug to `sanitizeFilenameSegment(parsed.pathname)`.
  On failure:
    - Updates the path slug to "endpoint".
- Delegates to `path.posix.join("emulators", "captures", sanitizeFilenameSegment(service), `${method.to…`.

*Source: [cli.ts:217–226](../../../../../packages/vibestack/src/emulate/cli.ts#L217-L226)*

### `resolveEmulatorTarget(emulatorUrl, explicitPath, captureUrl)`

*Takes `emulatorUrl` (text), `explicitPath` (optional text), and `captureUrl` (text); returns `{ readonly origin: string; readonly requestPath: string; }`.*

```mermaid
flowchart TD
    s1(["resolveEmulatorTarget"])
    s2["Set parsed emu"]
    s1 --> s2
    s3["Set origin"]
    s2 --> s3
    s4{"the explicit path exists?"}
    s3 --> s4
    s5["Return { origin, requestPath: explicitPath.…"]
    s4 -- "Yes" --> s5
    s6{"parsedEmu.pathname and the parsed emu's pat…?"}
    s4 --> s6
    s7["Return { origin, requestPath: ${parsedEmu.p…"]
    s6 -- "Yes" --> s7
    s8["Protected scope + error handlers"]
    s6 --> s8
```

- Sets the parsed emu to `new URL(emulatorUrl)`.
- Sets the origin to the parsed emu's origin.
- Returns an object containing `origin` and `explicitPath` if the explicit path exists.
- Returns `{ origin, requestPath: `${parsedEmu.pathname}${parsedEmu.search}` }` if `parsedEmu.pathname` and the parsed emu's pathname is not "/".
- Tries the following:
  - Sets the parsed capture to `new URL(captureUrl)`.
  - Returns `{ origin, requestPath: `${parsedCapture.pathname}${parsedCapture.search}` }`.
  On failure:
    - Returns `{ origin, requestPath: "/" }`.

*Source: [cli.ts:228–247](../../../../../packages/vibestack/src/emulate/cli.ts#L228-L247)*

### `envNameForService(service)`

*Takes `service` (text); returns text.*

Returns ``${service.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}_BASE_URL``.

*Source: [cli.ts:249–251](../../../../../packages/vibestack/src/emulate/cli.ts#L249-L251)*

### `collectCaptureFiles(dirPath)`

*Takes `dirPath` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["collectCaptureFiles"])
    s2["Set out"]
    s1 --> s2
    s3["Set walk(dir)"]
    s2 --> s3
    s4["walk(dirPath)"]
    s3 --> s4
    s5["Sorts out"]
    s4 --> s5
```

- Sets the out to an empty list.
- Helper **`walk(dir)`:**
  - Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
    - Builds a temporary path alongside the destination.
    - When `entry.isDirectory()`:
      - Calls `walk(full)`.
    - Otherwise:
      - If `entry.isFile()` and its name ends with ".json", appends the full to the out.
- Calls `walk(dirPath)`.
- Sorts `out`.

*Source: [cli.ts:253–264](../../../../../packages/vibestack/src/emulate/cli.ts#L253-L264)*

### `loadAndValidateCapture(filePath, displayLabel)`

*Takes `filePath` (text) and `displayLabel` (text); returns `CapturedExchange`.*

- Sets the raw to nothing (`undefined`).
- Tries to updates the raw to `JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown`; if that fails, throws an error.
- Delegates to `validateCapturedExchange(raw, displayLabel)`.

*Source: [cli.ts:266–277](../../../../../packages/vibestack/src/emulate/cli.ts#L266-L277)*

### `runVerifySubcommand(parsed, resolvedRoot, manifestPath, json, out, fetchImpl?)`

*Takes `parsed` (`ParsedFlags`), `resolvedRoot` (text), `manifestPath` (text), `json` (yes/no flag), `out` (function returning nothing), and optional `fetchImpl` (same type as `fetch`); asynchronously returns number.*

- Calls `getFlag(parsed, "service")`.
- Calls `getFlag(parsed, "capture")`.
- Calls `getFlag(parsed, "emulator-url")`.
- Throws an error ("verify requires --service <name>") if the service is missing.
- Throws an error ("verify requires --capture <file|dir>") if the capture flag is missing.
- Throws an error ("verify requires --emulator-url <url>") if the emulator URL is missing.
- Resolves path from `resolvedRoot` / `captureFlag`.
- Calls `fs.statSync(captureAbs, { throwIfNoEntry: false })`.
- Throws an error (`Capture path not found: ${captureFlag}`) if the capture stat is missing.
- Calls `captureStat.isDirectory()`.
- Sets the capture files to `collectCaptureFiles(captureAbs)` when the is directory exists, otherwise `[captureAbs]`.
- Throws an error (`No capture JSON files found in directory: ${captureFlag}`) if the capture files is empty.
- Calls `getFlag(parsed, "path")`.
- Calls `getFlag(parsed, "method")`.
- Calls `parseHeaderFlags(getAllFlags(parsed, "header"))`.
- Calls `parseBodyFlag(getFlag(parsed, "body"))`.
- Calls `getAllFlags(parsed, "ignore-key")`.
- Calls `parsed.booleans.has("allow-extra-keys")`.
- Sets the runs to an empty list.
- Walks through each file abs in the capture files:
  - Sets the display label to whether `path.relative(resolvedRoot, fileAbs).split(path.sep).join("/")` or the capture flag exists.
  - Calls `loadAndValidateCapture(fileAbs, displayLabel)`.
  - Calls `resolveEmulatorTarget( emulatorUrl, explicitPath, realCapture.request.url, )`.
  - Calls `(explicitMethod ?? realCapture.request.method ?? "GET").toUpperCase()`.
  - Awaits `verifyEmulatorParity({ realCapture, emulatorOrigin: origin, path: requestPath, method, …`.
  - Appends an object containing `file`, `method`, and `parity` to the runs.
- Checks whether every item in the runs satisfies `r.parity.ok`.
- Sets the latest verified at to `runs[runs.length - 1]!.parity.verifiedAt`.
- Sets the stamped entry to nothing (`undefined`).
- Sets the manifest warning to nothing (`undefined`).
- When the all ok exists:
  - Calls `loadManifest(resolvedRoot, manifestPath)`.
  - Finds the entry in the manifest's entries whose service matches the service.
  - Sets the files to `existing?.files` (falling back to an empty list).
  - When the files is empty:
    - Updates the manifest warning to ``not stamped verified in ${manifestPath}: emulator entry "$…`.
  - Otherwise:
    - Calls `computeContractHash(resolvedRoot, files)`.
    - Transforms each item of the runs.
    - Sorts `[...new Set([...(existing?.verifiedEndpoints ?? []), ...newEndpoints])]`.
    - Joins `path
        .relative(resolvedRoot, isDir ? captureAbs : path.dirname(captureAbs))
        .split(path.sep)` with "/".
    - Updates the stamped entry to an object containing `service` and `provider`.
    - Calls `saveManifest(resolvedRoot, upsertManifestEntry(manifest, stampedEntry), manifestPath)`.
- When the is directory is missing:
  - Sets the single to the first item in the runs.
  - When the JSON exists:
    - Calls `out( JSON.stringify( { ok: single.parity.ok, service, emulatorUrl: single.parity.emulat…`.
  - Otherwise:
    - When `single.parity.ok`:
      - Calls `out(`✓ Verified ${service} (${single.method} ${single.requestPath}) against ${captureFl…`.
      - When the stamped entry exists:
        - Calls `out(` stamped verified in ${manifestPath} (contractHash: ${stampedEntry.contractHash.sl…`.
      - Otherwise:
        - If the manifest warning exists, calls `out(` note: ${manifestWarning}`)`.
    - Otherwise:
      - Calls `out(`✗ Parity mismatch for ${service} (${single.method} ${single.requestPath}):`)`.
      - Walks through each issue in the single's parity issues:
        - Calls `out(` - ${issue.message}`)`.
  - Returns `single.parity.ok ? 0 : 1`.
- Calls `runs.flatMap((r) => r.parity.issues.map((issue) => ({ ...issue, file: r.file })))`.
- When the JSON exists:
  - Calls `out( JSON.stringify( { ok: allOk, service, captureDir: path.relative(resolvedRoot, capt…`.
- Otherwise:
  - Walks through each `r` in the runs:
    - When `r.parity.ok`:
      - Calls `out(`✓ Verified ${service} (${r.method} ${r.requestPath}) against ${r.file}`)`.
    - Otherwise:
      - Calls `out(`✗ Parity mismatch for ${service} (${r.method} ${r.requestPath}) [${r.file}]:`)`.
      - Walks through each issue in its parity issues:
        - Calls `out(` - ${issue.message}`)`.
  - When the all ok exists:
    - When the stamped entry exists:
      - Calls `out( ` stamped verified in ${manifestPath} (${runs.length} captures, contractHash: ${st…`.
    - Otherwise:
      - If the manifest warning exists, calls `out(` note: ${manifestWarning}`)`.
- Returns `allOk ? 0 : 1`.

*Source: [cli.ts:279–466](../../../../../packages/vibestack/src/emulate/cli.ts#L279-L466)*

### `runEmulateCommand(args, root, io?)`

*Takes `args` (list of text), `root` (text), and optional `io` (`EmulateCliIo`); asynchronously returns number.*

- Sets the write out to `io?.stdout` (falling back to `((text: string) => { process.stdout.write(text); })`).
- Sets the write error to `io?.stderr` (falling back to `((text: string) => { process.stderr.write(text); })`).
- Helper **`out(line)`** — Calls `writeOut(`${line}\n`)`.
- Helper **`err(line)`** — Calls `writeErr(`${line}\n`)`.
- Resolves path from `root`.
- Sets `[subcommand, ...rest]` to the arguments.
- When the subcommand is missing or the subcommand is "--help" or the subcommand is "-h" or the subcommand is "help":
  - Calls `out(EMULATE_USAGE)`.
  - Returns 0.
- Helper **`fail(error, json, exitCode)`:**
  - Calls `redactStringSecrets(error instanceof Error ? error.message : String(error))`.
  - When the JSON exists:
    - Calls `out(JSON.stringify({ ok: false, error: message }))`.
  - Otherwise:
    - Calls `err(message)`.
  - Returns the exit code.
- Calls `rest.includes("--json")`.
- Sets the parsed to nothing (`undefined`).
- Tries to updates the parsed to `parseFlags(rest)`; if that fails, delegates to `fail(error, wantsJson, error instanceof CliUsageError ? 2 : 1)`.
- When the parsed's booleans already contains "help":
  - Calls `out(EMULATE_USAGE)`.
  - Returns 0.
- Calls `parsed.booleans.has("json")`.
- Sets the manifest path to `getFlag(parsed, "manifest")` (falling back to the default manifest path (`DEFAULT_MANIFEST_PATH`)).
- Tries the following:
  - When the subcommand is "audit":
    - Calls `auditExternalServices(resolvedRoot, { manifestPath })`.
    - When the JSON exists:
      - Calls `out(JSON.stringify(audit, null, 2))`.
    - Otherwise:
      - Calls `out(`External service audit (${audit.scannedFiles} src files scanned):`)`.
      - If the audit's services is empty, calls `out(" No external services detected.")`.
      - Walks through each svc in the audit's covered:
        - Sets the status to svc.manifestEntry?.effectiveStatus ?? "unknown.
        - Calls `out(` ✓ ${svc.service} (${status}, ${svc.references.length} ref${svc.references.length …`.
      - Walks through each svc in the audit's uncovered:
        - Sets the first to `svc.references[0]`.
        - Sets the where to `` — e.g. ${first.file}:${first.line} (${first.kind}: ${first.value})`` when the first exists, otherwise "".
        - Calls `out(` ✗ ${svc.service} (uncovered${where})`)`.
      - If the audit's uncovered is non-empty, calls `out(`\n${audit.uncovered.length} uncovered external service(s). Register emulators in $…`.
    - Returns `audit.ok ? 0 : 1`.
  - When the subcommand is "status":
    - Calls `parsed.booleans.has("strict-verified")`.
    - Calls `loadManifest(resolvedRoot, manifestPath)`.
    - Calls `resolveManifestStatus(resolvedRoot, manifest, manifestPath)`.
    - Sets the has warnings to whether the status's summary unverified exceeds 0 or the status's summary stale exceeds 0.
    - Sets the ok to whether the strict verified is missing or the has warnings is missing.
    - When the JSON exists:
      - Calls `out( JSON.stringify( { ok, strictVerified, ...status, }, null, 2, ), )`.
    - Otherwise:
      - Calls `out( `Emulator status (${status.manifestPath}): ${status.summary.verified} verified, ` …`.
      - If the status' entries is empty, calls `out(" No emulators registered.")`.
      - Walks through each entry in the status' entries:
        - Sets the badge to "✓" when its effective status is "verified", otherwise "!".
        - Sets the detail to `` — ${entry.reason}`` when `entry.reason`, otherwise `entry.verifiedAt ? ` (verified ${entry.verifi…`.
        - Calls `out(` ${badge} ${entry.service} [${entry.effectiveStatus}] (${entry.provider}, ${entry.…`.
      - If the has warnings exists, calls `out( `\nwarning: ${status.summary.unverified} unverified and ${status.summary.stale} st…`.
    - Returns `ok ? 0 : 1`.
  - When the subcommand is "twins":
    - Throws an error ("twins takes at most one site name") if the parsed's positionals length exceeds 1.
    - Awaits `discoverWebsiteTwins({ baseUrl: twinBaseUrl(resolvedRoot, parsed, manifestPath), run: g…`.
    - When the JSON exists:
      - Calls `out(JSON.stringify({ ok: true, ...result }, null, 2))`.
    - Otherwise:
      - Calls `out(`Website twins for run "${result.run}"`)`.
      - Walks through each site in the result's sites:
        - Calls `out(` ${site.id} (${site.title})${site.readOnly ? " [read-only]" : ""} ${site.url}`)`.
        - If `site.search`, calls `out(` ${site.search.label} (name=${site.search.field})`)`.
        - Calls `out(` GET ${site.stateUrl}`)`.
        - Calls `out(` POST ${site.actionsUrl} ${site.actions.join(", ")}`)`.
        - Calls `out(` POST ${site.resetUrl}`)`.
    - Returns 0.
  - When the subcommand is "capture":
    - Calls `getFlag(parsed, "service")`.
    - Calls `getFlag(parsed, "url")`.
    - Throws an error ("capture requires --service <name>") if the service is missing.
    - Throws an error ("capture requires --url <url>") if the URL is missing.
    - Calls `(getFlag(parsed, "method") ?? "GET").toUpperCase()`.
    - Calls `parseHeaderFlags(getAllFlags(parsed, "header"))`.
    - Calls `parseBodyFlag(getFlag(parsed, "body"))`.
    - Sets the out direction to `getFlag(parsed, "out")` (falling back to `defaultCaptureFile(service, method, url)`).
    - Resolves path from `resolvedRoot` / `outRel`.
    - Awaits `captureExchange({ method, url, headers, body, fetchImpl: io?.fetchImpl, })`.
    - Calls `saveCapture(outAbs, exchange)`.
    - Sets the result to an object containing `ok` and `service`.
    - When the JSON exists:
      - Calls `out(JSON.stringify(result, null, 2))`.
    - Otherwise:
      - Calls `out(`✓ Captured ${method} ${exchange.request.url} -> HTTP ${exchange.response.status} (…`.
      - Calls `out(` wrote redacted contract capture to ${result.outFile}`)`.
    - Returns 0.
  - If the subcommand is "verify", delegates to `runVerifySubcommand(parsed, resolvedRoot, manifestPath, json, out, io?.fetchImpl)`.
  - When the subcommand is "start" or the subcommand is "stop":
    - Sets the service to `getFlag(parsed, "service")` (falling back to `parsed.positionals[0]`).
    - Calls `getFlag(parsed, "timeout")`.
    - Sets the timeout milliseconds to nothing (`undefined`).
    - When the timeout raw is present:
      - Calls `Number.parseInt(timeoutRaw, 10)`.
      - Throws an error (`--timeout must be a positive integer (got ${timeoutRaw})`) if the parsed timeout is not finite or the parsed timeout is at most 0.
      - Updates the timeout milliseconds to the parsed timeout.
    - When the subcommand is "start":
      - Awaits `startEmulators(resolvedRoot, { service, manifestPath, timeoutMs, fetchImpl: io?.fetchIm…`.
      - When the JSON exists:
        - Calls `out(JSON.stringify({ ok: true, started }, null, 2))`.
      - Otherwise:
        - Walks through each proc in the started:
          - Sets the verb to "Already running" when `proc.alreadyRunning`, otherwise "Started".
          - Sets the where to `` at ${proc.url}`` when `proc.url`, otherwise "".
          - Calls `out(`✓ ${verb} ${proc.service} (pid ${proc.pid}${where}) [${proc.baseUrlEnv}]`)`.
      - Returns 0.
    - Awaits `stopEmulators(resolvedRoot, { service, timeoutMs })`.
    - When the JSON exists:
      - Calls `out(JSON.stringify({ ok: true, stopped }, null, 2))`.
    - Otherwise:
      - When the stopped is empty:
        - Calls `out("No running emulators to stop.")`.
      - Otherwise:
        - Walks through each item in the stopped:
          - When `item.wasRunning`:
            - Calls `out(`✓ Stopped ${item.service} (pid ${item.pid})`)`.
          - Otherwise:
            - When `item.stopped`:
              - Calls `out(`- Cleaned stale state for ${item.service}`)`.
            - Otherwise:
              - Calls `out(`- ${item.service} is not running`)`.
    - Returns 0.
  - When the subcommand is "ps":
    - Sets the service to `getFlag(parsed, "service")` (falling back to `parsed.positionals[0]`).
    - Awaits `listEmulatorProcesses(resolvedRoot, { service, fetchImpl: io?.fetchImpl })`.
    - When the JSON exists:
      - Calls `out( JSON.stringify( { ok: true, total: status.running.length, running: status.running,…`.
    - Otherwise:
      - When the status' running is empty:
        - Calls `out("No running emulators.")`.
      - Otherwise:
        - Walks through each proc in the status' running:
          - Sets the badge to "✓" when `proc.healthy`, otherwise "!".
          - Sets the where to `` ${proc.url}`` when `proc.url`, otherwise "".
          - Calls `out(` ${badge} ${proc.service} (pid ${proc.pid}${where}) [${proc.baseUrlEnv}]`)`.
    - Returns 0.
  If `error (error)` occurs:
    - Delegates to `fail(error, json, error instanceof CliUsageError ? 2 : 1)`.
- When the JSON exists:
  - Calls `out(JSON.stringify({ ok: false, error: `unknown emulate command: ${subcommand}` }))`.
- Otherwise:
  - Calls `err(`unknown emulate command: ${subcommand}\n\n${EMULATE_USAGE}`)`.
- Returns 1.

*Source: [cli.ts:468–722](../../../../../packages/vibestack/src/emulate/cli.ts#L468-L722)*
