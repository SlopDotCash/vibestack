# Module Specification: `vite.config.ts`

- **Source:** `apps/site/vite.config.ts` (TypeScript, rev `55b38a574105`)
- **Coverage:** 17 explained · 2 partial · 0 opaque (19 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `BundledChunk` | readonly `type: "chunk"`, readonly `fileName: string`, readonly `facadeModuleId: string \| null`, readonly `imports: readonly string[]` | `vite.config.ts:L43-L48` |
| interface | `Prerender` | readonly `prerenderSite: typeof prerenderSite` | `vite.config.ts:L114-L116` |

## Behaviors

### `REPOSITORY` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `REPOSITORY`: Calls `path.resolve(SITE, "../..")`.

<details>
<summary>Details & Provenance (`vite.config.ts:L13`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/vite.config.ts:13-13` (offsets `543..590`, hash `ad92f8a036f3`)

</details>

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`vite.config.ts:L17-L18`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `apps/site/vite.config.ts:17-18` (offsets `677..829`, hash `95975728c90f`)

</details>

### `readJson` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. Returns result of: Calls `JSON.parse(readFileSync(file, "utf8"))`.

<details>
<summary>Details & Provenance (`vite.config.ts:L19`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `apps/site/vite.config.ts:19-19` (offsets `830..913`, hash `2b6218d2b7c9`)

</details>

### `repositoryInputs` (function)

- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Stores as `turbo`: Calls `readJson(path.join(REPOSITORY, "turbo.json"))`.
2. Sets `tasks` to `isRecord(turbo) ? turbo.tasks : undefined`.
3. Sets `task` to `isRecord(tasks) ? tasks[REPOSITORY_TASK] : undefined`.
4. Sets `inputs` to `isRecord(task) && Array.isArray(task.inputs) ? task.inputs : []`.
5. Stores as `rooted`: Calls `inputs.filter((input): input is string => typeof input === "string" && input.startsWith…`.
6. **If** `rooted.length === 0 || rooted.length !== inputs.length`:
   1. **Throws** `new Error(`turbo.json's ${REPOSITORY_TASK} must list each repository file the s…`.
7. Returns result of: Calls `rooted.map((input) => input.slice(TURBO_ROOT.length))`.

<details>
<summary>Details & Provenance (`vite.config.ts:L21-L29`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `apps/site/vite.config.ts:21-29` (offsets `915..1601`, hash `8582a104ee03`)

</details>

### `workspaceDirectories` (function)

- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Stores as `manifest`: Calls `readJson(path.join(SITE, "package.json"))`.
2. Sets `dependencies` to `isRecord(manifest) && isRecord(manifest.dependencies) ? manifest.dependencies : {}`.
3. Returns result of: Calls `Object.entries(dependencies).flatMap(([name, version]) => typeof version === "string" &…`.

<details>
<summary>Details & Provenance (`vite.config.ts:L31-L37`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `apps/site/vite.config.ts:31-37` (offsets `1603..2028`, hash `25500d1aac51`)

</details>

### `isBundledChunk` (function)

- **Inputs:** `item: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof item === "object" && item !== null && "type" in item && item.type === "chunk" && "…`.

<details>
<summary>Details & Provenance (`vite.config.ts:L50-L61`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `apps/site/vite.config.ts:50-61` (offsets `2337..2645`, hash `ea584e1808b7`)

</details>

### `extractRoutePreloads` (function)

- **Inputs:** `clientOutput: unknown`
- **Contract (declared/inferred):** Returns `RoutePreloads`

**Execution sequence:**
1. Sets `bundles` to `Array.isArray(clientOutput) ? clientOutput : [clientOutput]`.
2. Sets `chunks` to `[]`.
3. **Loops (for-of)** over `const bundle of bundles`:
   1. **If** `isRecord(bundle) && Array.isArray(bundle.output)`:
      1. **Loops (for-of)** over `const item of bundle.output`:
         1. **If** `isBundledChunk(item)`:
            1. Calls `chunks.push(item)`.
4. Sets `collect` to `(predicate: (id: string) => boolean): string[] => { const target = chunks.find((chu…`.
5. Returns `{ home: collect((id) => id.endsWith("/src/App.tsx")), docs: collect((id) => id.endsWith("…`.

<details>
<summary>Details & Provenance (`vite.config.ts:L63-L96`, status: explained)</summary>

- Raw return type: `RoutePreloads`
- Source span: `apps/site/vite.config.ts:63-96` (offsets `2647..4039`, hash `440aecfd6641`)

</details>

### `isPrerender` (function)

- **Inputs:** `module: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof module === "object" && module !== null && "prerenderSite" in module && typeof modu…`.

<details>
<summary>Details & Provenance (`vite.config.ts:L118-L119`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `apps/site/vite.config.ts:118-119` (offsets `4993..5178`, hash `25e372ba7345`)

</details>
