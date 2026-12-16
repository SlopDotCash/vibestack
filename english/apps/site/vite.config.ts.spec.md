# vite.config.ts

*Source: [apps/site/vite.config.ts](../../../apps/site/vite.config.ts) · TypeScript · rev `55b38a574105`*

## Types & Contracts

- **`BundledChunk`** *(interface)* — readonly `type: "chunk"`, readonly `fileName: string`, readonly `facadeModuleId: string | null`, readonly `imports: readonly string[]` · [vite.config.ts:43–48](../../../apps/site/vite.config.ts#L43-L48)
- **`Prerender`** *(interface)* — readonly `prerenderSite: typeof prerenderSite` · [vite.config.ts:114–116](../../../apps/site/vite.config.ts#L114-L116)

## Behavior

### `REPOSITORY`

Calls `path.resolve(SITE, "../..")`.

*Source: [vite.config.ts:13](../../../apps/site/vite.config.ts#L13)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [vite.config.ts:17–18](../../../apps/site/vite.config.ts#L17-L18)*

### `readJson(file)`

*Takes `file` (`string`).*

Delegates to `JSON.parse(readFileSync(file, "utf8"))`.

*Source: [vite.config.ts:19](../../../apps/site/vite.config.ts#L19)*

### `repositoryInputs()`

*Returns `readonly string[]`.*

- Calls `readJson(path.join(REPOSITORY, "turbo.json"))`.
- Sets the tasks to the turbo's tasks when `isRecord(turbo)`, otherwise nothing (`undefined`).
- Sets the task to the entry for the repository task (`REPOSITORY_TASK`) in tasks when `isRecord(tasks)`, otherwise nothing (`undefined`).
- Sets the inputs to the task's inputs when `isRecord(task)` and `Array.isArray(task.inputs)`, otherwise an empty list.
- Calls `inputs.filter((input): input is string => typeof input === "string" && input.startsWith…`.
- Throws an error if the rooted is empty or the rooted's length is not the inputs' length.
- Delegates to `rooted.map((input) => input.slice(TURBO_ROOT.length))`.

*Source: [vite.config.ts:21–29](../../../apps/site/vite.config.ts#L21-L29)*

### `workspaceDirectories()`

*Returns `readonly string[]`.*

Calls `readJson(path.join(SITE, "package.json"))`, sets the dependencies to the manifest's dependencies when `isRecord(manifest)` and `isRecord(manifest.dependencies)`, otherwise an empty object, and delegates to `Object.entries(dependencies).flatMap(([name, version]) => typeof version === "string" &…`.

*Source: [vite.config.ts:31–37](../../../apps/site/vite.config.ts#L31-L37)*

### `isBundledChunk(item)`

*Takes `item`; returns `boolean`.*

Returns whether the item is an object and the item is set and `"type" in item` and the item is a chunk and `"…`.

*Source: [vite.config.ts:50–61](../../../apps/site/vite.config.ts#L50-L61)*

### `extractRoutePreloads(clientOutput)`

*Takes `clientOutput`; returns `RoutePreloads`.*

- Sets the bundles to the client output when `Array.isArray(clientOutput)`, otherwise `[clientOutput]`.
- Sets the chunks to an empty list.
- Walks through each bundle in the bundles:
  - When `isRecord(bundle)` and `Array.isArray(bundle.output)`:
    - Walks through each item in its output:
      - If `isBundledChunk(item)`, appends the item to the chunks.
- Sets the collect to `(predicate: (id: string) => boolean): string[] => { const target = chunks.find((chu…`.
- Returns `{ home: collect((id) => id.endsWith("/src/App.tsx")), docs: collect((id) => id.endsWith("…`.

*Source: [vite.config.ts:63–96](../../../apps/site/vite.config.ts#L63-L96)*

### `isPrerender(module)`

*Takes `module`; returns `boolean`.*

Returns whether the module is an object and the module is set and `"prerenderSite" in module` and `typeof modu…`.

*Source: [vite.config.ts:118–119](../../../apps/site/vite.config.ts#L118-L119)*
