# vite.config.ts

*Source: [apps/site/vite.config.ts](../../../apps/site/vite.config.ts) · TypeScript · rev `55b38a574105`*

## Types & Contracts

- **`BundledChunk`** *(interface)* — readonly `type: "chunk"`, readonly `fileName: string`, readonly `facadeModuleId: string | null`, readonly `imports: readonly string[]` · [vite.config.ts:43–48](../../../apps/site/vite.config.ts#L43-L48)
- **`Prerender`** *(interface)* — readonly `prerenderSite: typeof prerenderSite` · [vite.config.ts:114–116](../../../apps/site/vite.config.ts#L114-L116)

## Behavior

### `REPOSITORY`

Calls `path.resolve(SITE, "../..")` (as `REPOSITORY`).

*Source: [vite.config.ts:13](../../../apps/site/vite.config.ts#L13)*

### `isRecord(value)`

*Returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [vite.config.ts:17–18](../../../apps/site/vite.config.ts#L17-L18)*

### `readJson(file)`

*Takes `file: string`.*

Returns the result of `JSON.parse(readFileSync(file, "utf8"))`.

*Source: [vite.config.ts:19](../../../apps/site/vite.config.ts#L19)*

### `repositoryInputs()`

*Returns `readonly string[]`.*

- Calls `readJson(path.join(REPOSITORY, "turbo.json"))` (as `turbo`).
- Computes `tasks` as `isRecord(turbo) ? turbo.tasks : undefined`.
- Computes `task` as `isRecord(tasks) ? tasks[REPOSITORY_TASK] : undefined`.
- Computes `inputs` as `isRecord(task) && Array.isArray(task.inputs) ? task.inputs : []`.
- Calls `inputs.filter((input): input is string => typeof input === "string" && input.startsWith…` (as `rooted`).
- Throws `Error` if `rooted` is empty or `rooted.length` is not `inputs.length`.
- Returns the result of `rooted.map((input) => input.slice(TURBO_ROOT.length))`.

*Source: [vite.config.ts:21–29](../../../apps/site/vite.config.ts#L21-L29)*

### `workspaceDirectories()`

*Returns `readonly string[]`.*

Calls `readJson(path.join(SITE, "package.json"))` (as `manifest`), computes `dependencies` as `isRecord(manifest) && isRecord(manifest.dependencies) ? manifest.dependencies : {}`, and returns the result of `Object.entries(dependencies).flatMap(([name, version]) => typeof version === "string" &…`.

*Source: [vite.config.ts:31–37](../../../apps/site/vite.config.ts#L31-L37)*

### `isBundledChunk(item)`

*Returns `boolean`.*

Returns `typeof item === "object" && item !== null && "type" in item && item.type === "chunk" && "…`.

*Source: [vite.config.ts:50–61](../../../apps/site/vite.config.ts#L50-L61)*

### `extractRoutePreloads(clientOutput)`

*Returns `RoutePreloads`.*

- Computes `bundles` as `Array.isArray(clientOutput) ? clientOutput : [clientOutput]`.
- Computes `chunks` as `[]`.
- **For const bundle of bundles:**
  - **If** `isRecord(bundle)` and `Array.isArray(bundle.output)`:
    - **For const item of bundle.output:**
      - If `isBundledChunk(item)`, calls `chunks.push(item)`.
- Computes `collect` as `(predicate: (id: string) => boolean): string[] => { const target = chunks.find((chu…`.
- Returns `{ home: collect((id) => id.endsWith("/src/App.tsx")), docs: collect((id) => id.endsWith("…`.

*Source: [vite.config.ts:63–96](../../../apps/site/vite.config.ts#L63-L96)*

### `isPrerender(module)`

*Returns `boolean`.*

Returns `typeof module === "object" && module !== null && "prerenderSite" in module && typeof modu…`.

*Source: [vite.config.ts:118–119](../../../apps/site/vite.config.ts#L118-L119)*
