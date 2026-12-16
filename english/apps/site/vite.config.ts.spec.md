# vite.config.ts

*Source: [apps/site/vite.config.ts](../../../apps/site/vite.config.ts) · TypeScript · rev `55b38a574105`*

## Overview

```mermaid
flowchart LR
    repositoryInputs["repositoryInputs"]
    REPOSITORY["REPOSITORY"]
    readJson["readJson"]
    workspaceDirectories["workspaceDirectories"]
    repositoryInputs --> REPOSITORY
    repositoryInputs --> readJson
    workspaceDirectories --> readJson
```

## Data Shapes & Contracts

### `BundledChunk` *(Data Shape)* · [vite.config.ts:43–48](../../../apps/site/vite.config.ts#L43-L48)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **type** | `"chunk"` | required, read-only |
| **fileName** | text | required, read-only |
| **facadeModuleId** | text or none | required, read-only |
| **imports** | list of text | required, read-only |

### `Prerender` *(Data Shape)* · [vite.config.ts:114–116](../../../apps/site/vite.config.ts#L114-L116)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **prerenderSite** | same type as `prerenderSite` | required, read-only |

## Behavior

### `REPOSITORY`

Resolves path from `SITE` / `"../.."`.

*Source: [vite.config.ts:13](../../../apps/site/vite.config.ts#L13)*

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [vite.config.ts:17–18](../../../apps/site/vite.config.ts#L17-L18)*

### `readJson(file)`

*Takes `file` (text).*

Parses `readFileSync(file, "utf8")` as JSON.

*Source: [vite.config.ts:19](../../../apps/site/vite.config.ts#L19)*

### `repositoryInputs()`

*Returns list of text.*

- Calls `readJson(path.join(REPOSITORY, "turbo.json"))`.
- Sets the tasks to the turbo's tasks when the turbo is a record, otherwise nothing (`undefined`).
- Sets the task to the entry for the repository task (`REPOSITORY_TASK`) in tasks when the tasks is a record, otherwise nothing (`undefined`).
- Sets the inputs to the task's inputs when the task is a record and the task's inputs is an array, otherwise an empty list.
- Filters the inputs to items `(input): input is string => typeof input === "string" && in…`.
- Throws an error if the rooted is empty or the rooted's length is not the inputs' length.
- Transforms each item of the rooted.

*Source: [vite.config.ts:21–29](../../../apps/site/vite.config.ts#L21-L29)*

### `workspaceDirectories()`

*Returns list of text.*

Calls `readJson(path.join(SITE, "package.json"))`, sets the dependencies to the manifest's dependencies when the manifest is a record and the manifest's dependencies is a record, otherwise an empty object, and delegates to `Object.entries(dependencies).flatMap(([name, version]) => typeof version === "string" &…`.

*Source: [vite.config.ts:31–37](../../../apps/site/vite.config.ts#L31-L37)*

### `isBundledChunk(item)`

*Takes `item`; returns yes/no flag.*

Returns whether the item is an object and the item is set and `"type" in item` and the item is a chunk and `"…`.

*Source: [vite.config.ts:50–61](../../../apps/site/vite.config.ts#L50-L61)*

### `extractRoutePreloads(clientOutput)`

*Takes `clientOutput`; returns `RoutePreloads`.*

```mermaid
flowchart TD
    s1(["extractRoutePreloads"])
    s2["Set bundles"]
    s1 --> s2
    s3["Set chunks"]
    s2 --> s3
    s4["For each bundle in bundles"]
    s3 --> s4
    s5["Set collect(predicate)"]
    s4 --> s5
    s6(["Return { home: collect((id) = id.endsWith(…"])
    s5 --> s6
```

- Sets the bundles to the client output when the client output is an array, otherwise `[clientOutput]`.
- Sets the chunks to an empty list.
- Walks through each bundle in the bundles:
  - When the bundle is a record and its output is an array:
    - Walks through each item in its output:
      - If the item is bundled chunk, appends the item to the chunks.
- Helper **`collect(predicate)`:**
  - Finds the entry in the chunks where `chunk.facadeModuleId` and `predicate(chunk.facadeMo…`.
  - Returns an empty list if the target is missing.
  - Sets the seen to `new Set<string>()`.
  - Sets the queue to `[target.fileName]`.
  - While the queue is non-empty:
    - Calls `queue.shift()`.
    - When the file name exists or the seen already contains the file name:
      - Adds the file name to the seen.
      - Finds the entry in the chunks whose file name matches the file name.
      - If the found exists, appends `...found.imports` to the queue.
  - Transforms each item of `[...seen]`.
- Returns an object containing `home` and `docs`.

*Source: [vite.config.ts:63–96](../../../apps/site/vite.config.ts#L63-L96)*

### `isPrerender(module)`

*Takes `module`; returns yes/no flag.*

Returns whether the module is an object and the module is set and `"prerenderSite" in module` and `typeof modu…`.

*Source: [vite.config.ts:118–119](../../../apps/site/vite.config.ts#L118-L119)*
