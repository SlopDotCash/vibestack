# cli.ts

*Source: [packages/vibestack/src/emulate/cli.ts](../../../../../packages/vibestack/src/emulate/cli.ts) · TypeScript · rev `8be85e1e7d56`*

## Types & Contracts

- **`EmulateCliIo`** *(interface)* — Injectable I/O hooks for testing {@link runEmulateCommand} cleanly. (readonly `stdout?: (chunk: string) => void`, readonly `stderr?: (chunk: string) => void`, readonly `fetchImpl?: typeof fetch`) · [cli.ts:31–35](../../../../../packages/vibestack/src/emulate/cli.ts#L31-L35)
- **`CliUsageError`** *(class)* — extends Error · [cli.ts:69–74](../../../../../packages/vibestack/src/emulate/cli.ts#L69-L74)
- **`ParsedFlags`** *(interface)* — readonly `positionals: string[]`, readonly `booleans: Set<string>`, readonly `values: Map<string, string[]>` · [cli.ts:76–80](../../../../../packages/vibestack/src/emulate/cli.ts#L76-L80)

## Behavior

### `EMULATE_USAGE`

*Returns `"usage: vibestack emulate <command> [options]\n\nManage, audit, capture, and verify stateful external-service emulators.\n\nCommands:\n audit [--manifest <path>] [--json]\n Scan s…`.*

Sets the emulate usage (`EMULATE_USAGE`) to whether ``usage: vibestack emulate <command> [options] Manage, audit, capture, and verify st…`.

*Source: [cli.ts:37–67](../../../../../packages/vibestack/src/emulate/cli.ts#L37-L67)*

### `parseFlags(args)`

*Takes `args` (`readonly string[]`); returns `ParsedFlags`.*

- Sets the positionals to an empty list.
- Sets the booleans to whether `new Set<string>()`.
- Sets the values to whether `new Map<string, string[]>()`.
- Sets the push value to `(key: string, val: string): void => { const list = values.get(key) ?? []; list.push…`.
- For let i = 0; i < args.length; i += 1:
  - Sets the argument to the entry for the i in args.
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

*Takes `parsed` (`ParsedFlags`) and `name` (`string`); returns `string | undefined`.*

Calls `parsed.values.get(name)`, then returns whether the list exists and the list's length exceeds `0 ? list[list.length - 1] : undefined`.

*Source: [cli.ts:156–159](../../../../../packages/vibestack/src/emulate/cli.ts#L156-L159)*

### `twinBaseUrl(root, parsed, manifestPath)`

*Takes `root` (`string`), `parsed` (`ParsedFlags`), and `manifestPath` (`string`); returns `string | undefined`.*

- Calls `getFlag(parsed, "service")`.
- Calls `getFlag(parsed, "url")`.
- When the URL is present:
  - Throws an error ("twins takes either --url or --service") if the service is present.
  - Returns the URL.
- Calls `loadManifest(root, manifestPath).entries.filter((entry) => service === undefined ? entr…`.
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

*Takes `parsed` (`ParsedFlags`) and `name` (`string`); returns `readonly string[]`.*

Returns `parsed.values.get(name) ?? []`.

*Source: [cli.ts:186–188](../../../../../packages/vibestack/src/emulate/cli.ts#L186-L188)*

### `parseHeaderFlags(rawHeaders)`

*Takes `rawHeaders` (`readonly string[]`); returns `Record<string, string>`.*

- Sets the out to an empty object.
- Walks through each raw in the raw headers:
  - Calls `raw.indexOf(":")`.
  - Throws an error ('Invalid --header flag: expected "Key: Value"') if the colon is at most 0.
  - Calls `raw.slice(0, colon).trim()`.
  - Calls `raw.slice(colon + 1).trim()`.
  - Throws an error ("Invalid --header flag: header name cannot be empty") if the key is missing.
  - Updates `out[key] = val`.
- Returns the out.

*Source: [cli.ts:190–201](../../../../../packages/vibestack/src/emulate/cli.ts#L190-L201)*

### `parseBodyFlag(raw)`

*Takes `raw` (`string | undefined`).*

Returns nothing (`undefined`) if the raw is missing or `raw.trim()` is "", then delegates to `tryParseJsonHeuristic(raw, { primitives: true })`.

*Source: [cli.ts:203–206](../../../../../packages/vibestack/src/emulate/cli.ts#L203-L206)*

### `sanitizeFilenameSegment(input)`

*Takes `input` (`string`); returns `string`.*

Returns input .toLowerCase() .replace(/[^a-z0-9]+/g, "-") .replace(/^-+|-+$/g, "") || "root.

*Source: [cli.ts:208–215](../../../../../packages/vibestack/src/emulate/cli.ts#L208-L215)*

### `defaultCaptureFile(service, method, rawUrl)`

*Takes `service` (`string`), `method` (`string`), and `rawUrl` (`string`); returns `string`.*

- Sets the path slug to nothing (`undefined`).
- Tries the following:
  - Sets the parsed to `new URL(rawUrl)`.
  - Updates the path slug to `sanitizeFilenameSegment(parsed.pathname)`.
  On failure:
    - Updates the path slug to "endpoint".
- Delegates to `path.posix.join("emulators", "captures", sanitizeFilenameSegment(service), `${method.to…`.

*Source: [cli.ts:217–226](../../../../../packages/vibestack/src/emulate/cli.ts#L217-L226)*

### `resolveEmulatorTarget(emulatorUrl, explicitPath, captureUrl)`

*Takes `emulatorUrl` (`string`), `explicitPath` (`string | undefined`), and `captureUrl` (`string`); returns `{ readonly origin: string; readonly requestPath: string; }`.*

- Sets the parsed emu to `new URL(emulatorUrl)`.
- Sets the origin to the parsed emu's origin.
- Returns `{ origin, requestPath: explicitPath.startsWith("/") ? explicitPath : `/${explicitPath}` }` if the explicit path exists.
- Returns `{ origin, requestPath: `${parsedEmu.pathname}${parsedEmu.search}` }` if `parsedEmu.pathname` and the parsed emu's pathname is not "/".
- Tries the following:
  - Sets the parsed capture to `new URL(captureUrl)`.
  - Returns `{ origin, requestPath: `${parsedCapture.pathname}${parsedCapture.search}` }`.
  On failure:
    - Returns `{ origin, requestPath: "/" }`.

*Source: [cli.ts:228–247](../../../../../packages/vibestack/src/emulate/cli.ts#L228-L247)*

### `envNameForService(service)`

*Takes `service` (`string`); returns `string`.*

Returns ``${service.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}_BASE_URL``.

*Source: [cli.ts:249–251](../../../../../packages/vibestack/src/emulate/cli.ts#L249-L251)*

### `collectCaptureFiles(dirPath)`

*Takes `dirPath` (`string`); returns `string[]`.*

Sets the out to an empty list, sets the walk to `(dir: string): void => { for (const entry of fs.readdirSync(dir, { withFileTypes: t…`, calls `walk(dirPath)`, and delegates to `out.sort()`.

*Source: [cli.ts:253–264](../../../../../packages/vibestack/src/emulate/cli.ts#L253-L264)*

### `loadAndValidateCapture(filePath, displayLabel)`

*Takes `filePath` (`string`) and `displayLabel` (`string`); returns `CapturedExchange`.*

- Sets the raw to nothing (`undefined`).
- Tries to updates the raw to `JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown`; if that fails, throws an error.
- Delegates to `validateCapturedExchange(raw, displayLabel)`.

*Source: [cli.ts:266–277](../../../../../packages/vibestack/src/emulate/cli.ts#L266-L277)*

### `runVerifySubcommand(parsed, resolvedRoot, manifestPath, json, out, fetchImpl?)`

*Takes `parsed` (`ParsedFlags`), `resolvedRoot` (`string`), `manifestPath` (`string`), `json` (`boolean`), `out` (`(line: string) => void`), and optional `fetchImpl` (`typeof fetch`); asynchronously returns `Promise<number>`.*

- Calls `getFlag(parsed, "service")`.
- Calls `getFlag(parsed, "capture")`.
- Calls `getFlag(parsed, "emulator-url")`.
- Throws an error ("verify requires --service <name>") if the service is missing.
- Throws an error ("verify requires --capture <file|dir>") if the capture flag is missing.
- Throws an error ("verify requires --emulator-url <url>") if the emulator URL is missing.
- Calls `path.resolve(resolvedRoot, captureFlag)`.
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
  - Appends `{ file: displayLabel, method, requestPath, parity }` to the runs.
- Calls `runs.every((r) => r.parity.ok)`.
- Sets the latest verified at to `runs[runs.length - 1]!.parity.verifiedAt`.
- Sets the stamped entry to nothing (`undefined`).
- Sets the manifest warning to nothing (`undefined`).
- When the all ok exists:
  - Calls `loadManifest(resolvedRoot, manifestPath)`.
  - Finds the entry in the manifest's entries whose service matches the service.
  - Sets the files to `existing?.files ?? []`.
  - When the files is empty:
    - Updates the manifest warning to ``not stamped verified in ${manifestPath}: emulator entry "$…`.
  - Otherwise:
    - Calls `computeContractHash(resolvedRoot, files)`.
    - Calls `runs.map((r) => `${r.method} ${r.requestPath.split("?")[0]}`)`.
    - Calls `[...new Set([...(existing?.verifiedEndpoints ?? []), ...newEndpoints])].sort()`.
    - Calls `path .relative(resolvedRoot, isDir ? captureAbs : path.dirname(captureAbs)) .split(path…`.
    - Updates the stamped entry to `{ service, kind: existing?.kind ?? "http", provider: existi…`.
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
  - Walks through each r in the runs:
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

*Takes `args` (`readonly string[]`), `root` (`string`), and optional `io` (`EmulateCliIo`); asynchronously returns `Promise<number>`.*

- Sets the write out to `io?.stdout ?? ((text: string) => { process.stdout.write(text); })`.
- Sets the write error to `io?.stderr ?? ((text: string) => { process.stderr.write(text); })`.
- Sets the out to `(line: string): void => { writeOut(`${line}\n`); }`.
- Sets the error to `(line: string): void => { writeErr(`${line}\n`); }`.
- Calls `path.resolve(root)`.
- Sets `[subcommand, ...rest]` to the arguments.
- When the subcommand is missing or the subcommand is "--help" or the subcommand is "-h" or the subcommand is "help":
  - Calls `out(EMULATE_USAGE)`.
  - Returns 0.
- Sets the fail to `(error: unknown, json: boolean, exitCode = 1): number => { const message = redactSt…`.
- Calls `rest.includes("--json")`.
- Sets the parsed to nothing (`undefined`).
- Tries to updates the parsed to `parseFlags(rest)`; if that fails, delegates to `fail(error, wantsJson, error instanceof CliUsageError ? 2 : 1)`.
- When the parsed's booleans already contains "help":
  - Calls `out(EMULATE_USAGE)`.
  - Returns 0.
- Calls `parsed.booleans.has("json")`.
- Sets the manifest path to `getFlag(parsed, "manifest") ?? DEFAULT_MANIFEST_PATH`.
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
    - Sets the out direction to `getFlag(parsed, "out") ?? defaultCaptureFile(service, method, url)`.
    - Calls `path.resolve(resolvedRoot, outRel)`.
    - Awaits `captureExchange({ method, url, headers, body, fetchImpl: io?.fetchImpl, })`.
    - Calls `saveCapture(outAbs, exchange)`.
    - Sets the result to `{ ok: true, service, outFile: path.relative(resolvedRoot, outAbs).split(path.sep).j…`.
    - When the JSON exists:
      - Calls `out(JSON.stringify(result, null, 2))`.
    - Otherwise:
      - Calls `out(`✓ Captured ${method} ${exchange.request.url} -> HTTP ${exchange.response.status} (…`.
      - Calls `out(` wrote redacted contract capture to ${result.outFile}`)`.
    - Returns 0.
  - If the subcommand is "verify", delegates to `runVerifySubcommand(parsed, resolvedRoot, manifestPath, json, out, io?.fetchImpl)`.
  - When the subcommand is "start" or the subcommand is "stop":
    - Sets the service to `getFlag(parsed, "service") ?? parsed.positionals[0]`.
    - Calls `getFlag(parsed, "timeout")`.
    - Sets the timeout milliseconds to nothing (`undefined`).
    - When the timeout raw is present:
      - Calls `Number.parseInt(timeoutRaw, 10)`.
      - Throws an error (`--timeout must be a positive integer (got ${timeoutRaw})`) if the parsed timeout is not a valid number or the parsed timeout is at most 0.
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
    - Sets the service to `getFlag(parsed, "service") ?? parsed.positionals[0]`.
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
