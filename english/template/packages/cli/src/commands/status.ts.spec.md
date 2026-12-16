# Module Specification: `status.ts`

- **Source:** `template/packages/cli/src/commands/status.ts` (TypeScript, rev `d43fa6e57dce`)
- **Coverage:** 8 explained · 0 partial · 0 opaque (8 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `PackageSummary` | readonly `name: string`, readonly `path: string`, readonly `scripts: readonly string[]`, readonly `hasGen: boolean` | `status.ts:L6-L11` |
| interface | `WorkspaceStatus` | readonly `project: string`, readonly `rootGen: boolean`, readonly `specs: readonly string[]`, readonly `packages: readonly PackageSummary[]` | `status.ts:L13-L18` |

## Behaviors

### `readScriptNames` (function)

- **Inputs:** `manifest: Record<string, unknown>`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Sets `scripts` to `manifest.scripts`.
2. **If** `typeof scripts !== "object" || scripts === null || Array.isArray(scripts)`:
   1. Returns `[]`.
3. Returns result of: Calls `Object.keys(scripts).sort()`.

<details>
<summary>Details & Provenance (`status.ts:L20-L24`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `template/packages/cli/src/commands/status.ts:20-24` (offsets `473..721`, hash `2531895f9ab9`)

</details>

### `listSpecs` (function)

- **Inputs:** `rootDir: string`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Stores as `specDir`: Calls `path.join(rootDir, "spec")`.
2. **If** `!fs.existsSync(specDir)`:
   1. Returns `[]`.
3. Returns result of: Calls `fs .globSync("**/*.md", { cwd: specDir }) .map((rel) => `spec/${rel.split(path.sep).joi…`.

<details>
<summary>Details & Provenance (`status.ts:L26-L33`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `template/packages/cli/src/commands/status.ts:26-33` (offsets `723..996`, hash `f7db563ecade`)

</details>

### `readWorkspacePatterns` (function)

- **Inputs:** `rootDir: string`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Stores as `workspaceFile`: Calls `path.join(rootDir, "pnpm-workspace.yaml")`.
2. **If** `!fs.existsSync(workspaceFile)`:
   1. Returns `["apps/*", "packages/*"]`.
3. Stores as `content`: Calls `fs.readFileSync(workspaceFile, "utf8")`.
4. Sets `patterns` to `[]`.
5. Sets `inPackages` to `false`.
6. **Loops (for-of)** over `const rawLine of content.split(/\r?\n/)`:
   1. Stores as `stripped`: Calls `rawLine.replace(/#.*$/, "")`.
   2. **If** `!inPackages`:
      1. **If** `/^packages\s*:\s*$/.test(stripped)`:
         1. Mutates state: inPackages = true.
      2. **[Opaque expression]** `continue;` (`status.ts:L45`).
   3. **If** `/^\S/.test(stripped)`:
      1. **[Opaque expression]** `break;` (`status.ts:L47`).
   4. Stores as `item`: Calls `/^\s*-\s+(.+?)\s*$/.exec(stripped)`.
   5. **If** `!item`:
      1. **[Opaque expression]** `continue;` (`status.ts:L49`).
   6. Stores as `value`: Calls `item[1].replace(/^["']|["']$/g, "")`.
   7. **If** `value.length > 0`:
      1. Calls `patterns.push(value)`.
7. Returns `patterns.length > 0 ? patterns : ["apps/*", "packages/*"]`.

<details>
<summary>Details & Provenance (`status.ts:L35-L54`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `template/packages/cli/src/commands/status.ts:35-54` (offsets `998..1822`, hash `55a53318754a`)

</details>

### `listWorkspacePackages` (function)

- **Inputs:** `rootDir: string`
- **Contract (declared/inferred):** Returns `readonly PackageSummary[]`

**Execution sequence:**
1. Stores as `patterns`: Calls `readWorkspacePatterns(rootDir)`.
2. Stores as `includes`: Calls `patterns.filter((pattern) => !pattern.startsWith("!"))`.
3. Stores as `excludes`: Calls `patterns.filter((pattern) => pattern.startsWith("!")).map((pattern) => pattern.slice(1))`.
4. Sets `matched` to `new Set<string>()`.
5. **Loops (for-of)** over `const pattern of includes`:
   1. **Loops (for-of)** over `const rel of fs.globSync(pattern, { cwd: rootDir, exclude: exc…`:
      1. Stores as `normalized`: Calls `rel.split(path.sep).join("/").replace(/\/+$/, "")`.
      2. **If** `normalized.length > 0 && normalized !== "."`:
         1. Calls `matched.add(normalized)`.
6. Sets `results` to `[]`.
7. **Loops (for-of)** over `const relPath of [...matched].sort((a, b) => a.localeCompare(b))`:
   1. Stores as `pkgDir`: Calls `path.join(rootDir, relPath)`.
   2. **If** `!fs.statSync(pkgDir, { throwIfNoEntry: false })?.isDirectory()`:
      1. **[Opaque expression]** `continue;` (`status.ts:L70`).
   3. Stores as `manifest`: Calls `readJsonRecord(path.join(pkgDir, "package.json"))`.
   4. **If** `!manifest`:
      1. **[Opaque expression]** `continue;` (`status.ts:L72`).
   5. Sets `name` to `typeof manifest.name === "string" && manifest.name.length > 0 ? manifest.name : rel…`.
   6. Calls `results.push({ name, path: relPath, scripts: readScriptNames(manifest), hasGen: fs.exis…`.
8. Returns `results`.

<details>
<summary>Details & Provenance (`status.ts:L56-L82`, status: explained)</summary>

- Raw return type: `readonly PackageSummary[]`
- Source span: `template/packages/cli/src/commands/status.ts:56-82` (offsets `1824..3090`, hash `238e6cc1a0d7`)

</details>

### `formatStatus` (function)

- **Inputs:** `status: WorkspaceStatus`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Sets `nameWidth` to `Math.max(7, ...status.packages.map((pkg) => pkg.name.length)) + 2`.
2. Sets `pathWidth` to `Math.max(4, ...status.packages.map((pkg) => pkg.path.length)) + 2`.
3. Sets `lines` to `[ `${status.project} specs:${String(status.specs.length)} packages:${String(status.…`.
4. **Loops (for-of)** over `const pkg of status.packages`:
   1. Sets `scripts` to `pkg.scripts.length > 0 ? pkg.scripts.join(", ") : "-"`.
   2. Calls `lines.push(` ${pkg.name.padEnd(nameWidth)}${pkg.path.padEnd(pathWidth)}[${scripts}]`)`.
5. Returns `lines`.

<details>
<summary>Details & Provenance (`status.ts:L84-L95`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `template/packages/cli/src/commands/status.ts:84-95` (offsets `3092..3737`, hash `06ca3a55fcdb`)

</details>

### `statusCommand` (exported value)

- **Contract (declared/inferred):** Returns `RegisteredCommand`

**Execution sequence:**
1. Stores as `statusCommand`: Calls `defineCommand({ name: "status", summary: "Inspect workspace packages, specs, and genera…`.

<details>
<summary>Details & Provenance (`status.ts:L97-L132`, status: explained)</summary>

- Raw return type: `RegisteredCommand`
- Source span: `template/packages/cli/src/commands/status.ts:97-132` (offsets `3739..5031`, hash `c43612f4454d`)

</details>
