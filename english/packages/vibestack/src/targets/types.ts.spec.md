# types.ts

*Source: [packages/vibestack/src/targets/types.ts](../../../../../packages/vibestack/src/targets/types.ts) · TypeScript · rev `d71981817fd1`*

## Data Shapes & Contracts

### `EvaluatedKindInstance` *(Data Shape)* · [types.ts:14–20](../../../../../packages/vibestack/src/targets/types.ts#L14-L20)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **kind** | text | required, read-only |
| **typeName** | text | required, read-only |
| **value** | any value | required, read-only |
| **doc** | text | optional, read-only |

### `ModuleIR` *(Data Shape)* · [types.ts:22–48](../../../../../packages/vibestack/src/targets/types.ts#L22-L48)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **source** | text | required, read-only |
| **imports** | list of text | required, read-only |
| **typeOnly** | list of text | required, read-only |
| **links** | `{ readonly module: string; readonly alias?: string; readonly e…` | required, read-only |
| **localTypedefs** | list of `Json` | required, read-only |
| **typedefs** | list of `Json` | required, read-only |
| **vals** | list of `Json` | required, read-only |
| **funs** | list of `Json` | required, read-only |
| **consts** | list of `Json` | required, read-only |
| **roles** | `Roles` | required, read-only |
| **types** | `Types` | required, read-only |
| **inferred** | optional function returning `Json` | required, read-only |
| **typeOf** | function returning `Json` | required, read-only |
| **sig** | function returning `{ params: { name: string; type: Json }[]; result: Json }` | required, read-only |
| **origin** | optional function returning `Origin` | required, read-only |
| **variants** | set of text | required, read-only |
| **localNames** | set of text | required, read-only |
| **cameFrom** | `ReadonlyMap<string, string>` | required, read-only |
| **simulatorOnly** | set of text | required, read-only |
| **evaluatedInstances** | list of `EvaluatedKindInstance` | optional, read-only |

### `EmittedFile` *(Data Shape)* · [types.ts:50–54](../../../../../packages/vibestack/src/targets/types.ts#L50-L54)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required, read-only |
| **content** | text | required, read-only |
| **ownerRoot** | yes/no flag | optional, read-only |

### `EmitContext` *(Data Shape)* · [types.ts:56–65](../../../../../packages/vibestack/src/targets/types.ts#L56-L65)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required, read-only |
| **ownerDir** | text | required, read-only |
| **namespace** | text | required, read-only |
| **owner** | `ResolvedOwnerConfig` | required, read-only |
| **specs** | list of `Spec` | required, read-only |
| **models** | `ReadonlyMap<string, Model>` | required, read-only |
| **needed** | list of text | required, read-only |
| **held** | `ReadonlyMap<string, Held>` | optional, read-only |

### `EmitResult` *(Data Shape)* · [types.ts:67–70](../../../../../packages/vibestack/src/targets/types.ts#L67-L70)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **files** | list of `EmittedFile` | required, read-only |
| **warnings** | list of text | optional, read-only |

### `ReplayRequest` *(Data Shape)* · [types.ts:72–82](../../../../../packages/vibestack/src/targets/types.ts#L72-L82)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **frozen** | yes/no flag | optional, read-only |
| **root** | text | required, read-only |
| **ownerDir** | text | required, read-only |
| **owner** | `ResolvedOwnerConfig` | required, read-only |
| **spec** | `Spec` | required, read-only |
| **model** | `Model` | required, read-only |
| **traces** | list of list of `Step` | required, read-only |
| **wireRoundtrip** | yes/no flag | optional, read-only |
| **memory** | `Memory` | required, read-only |

### `StageOutcome` *(Data Shape)* · [types.ts:84–91](../../../../../packages/vibestack/src/targets/types.ts#L84-L91)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **summary** | text | required, read-only |
| **detail** | text | optional, read-only |
| **where** | text | optional, read-only |
| **cacheable** | yes/no flag | optional, read-only |
| **extraFiles** | list of text | optional, read-only |

### `TypecheckRequest` *(Data Shape)* · [types.ts:93–100](../../../../../packages/vibestack/src/targets/types.ts#L93-L100)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required, read-only |
| **ownerDir** | text | required, read-only |
| **dirPrefix** | text | required, read-only |
| **owner** | `ResolvedOwnerConfig` | required, read-only |
| **frozen** | yes/no flag | optional, read-only |
| **memory** | `Memory` | required, read-only |

### `TestRequest` *(Data Shape)* · [types.ts:102–113](../../../../../packages/vibestack/src/targets/types.ts#L102-L113)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required, read-only |
| **ownerDir** | text | required, read-only |
| **dirPrefix** | text | required, read-only |
| **owner** | `ResolvedOwnerConfig` | required, read-only |
| **specs** | list of `Spec` | required, read-only |
| **mode** | `TestProfile` | required, read-only |
| **fresh** | yes/no flag | required, read-only |
| **frozen** | yes/no flag | optional, read-only |
| **maxWorkers** | number | optional, read-only |
| **memory** | `Memory` | required, read-only |

### `VerifyRequest` *(Data Shape)* · [types.ts:115–125](../../../../../packages/vibestack/src/targets/types.ts#L115-L125)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **frozen** | yes/no flag | optional, read-only |
| **srcFiles** | list of `SrcFile` | optional, read-only |
| **root** | text | required, read-only |
| **ownerDir** | text | required, read-only |
| **dirPrefix** | text | required, read-only |
| **owner** | `ResolvedOwnerConfig` | required, read-only |
| **specs** | list of `Spec` | required, read-only |
| **models** | `ReadonlyMap<string, Model>` | required, read-only |
| **memory** | `Memory` | required, read-only |

### `TargetFingerprint` *(Data Shape)* · [types.ts:127–131](../../../../../packages/vibestack/src/targets/types.ts#L127-L131)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `TargetLang` | required, read-only |
| **version** | text | required, read-only |
| **extra** | map from text to text | optional, read-only |

### `TargetBackend` *(Data Shape)* · [types.ts:133–151](../../../../../packages/vibestack/src/targets/types.ts#L133-L151)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `TargetLang` | required, read-only |
| **label** | text | required, read-only |
| **mode** | `EmissionMode` | required, read-only |
| **extensions** | list of text | required, read-only |
| **manifestFiles** | list of text | required, read-only |
| **lockFiles** | list of text | required, read-only |
| **ignoreDirs** | list of text | required, read-only |
| **emitOwner** | `EmitResult` or async `EmitResult` | required |
| **replay** | async `StageOutcome` | optional |
| **typecheck** | async optional `StageOutcome` | required |
| **runTests** | async optional `StageOutcome` | optional |
| **verify** | async optional `StageOutcome` | optional |
| **fingerprint** | async `TargetFingerprint` | required |
| **fastStamps** | list of `[string, string]` | optional |
| **exploreFingerprint** | optional text | optional |
| **inputFingerprint** | optional text | optional |
| **isTestFile** | yes/no flag | optional |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`EmissionMode`** | type | "native-core", "contract-conformance", or "none" | [types.ts:12](../../../../../packages/vibestack/src/targets/types.ts#L12) |
