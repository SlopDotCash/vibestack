# prototype-types.ts

*Source: [packages/studio/src/prototype-types.ts](../../../../packages/studio/src/prototype-types.ts) · TypeScript · rev `f117d86fe79f`*

## Data Shapes & Contracts

### `PrototypeFile` *(Data Shape)* · [prototype-types.ts:6–11](../../../../packages/studio/src/prototype-types.ts#L6-L11)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required, read-only |
| **title** | text | required, read-only |
| **openNotes** | number | required, read-only |
| **stories** | list of text | optional, read-only |

### `PrototypeNote` *(Data Shape)* · [prototype-types.ts:13–22](../../../../packages/studio/src/prototype-types.ts#L13-L22)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required, read-only |
| **file** | text | required, read-only |
| **xy** | `PctPoint` | required, read-only |
| **sel** | text | optional, read-only |
| **txt** | text | optional, read-only |
| **at** | `PctPoint` | optional, read-only |
| **vp** | `PrototypeViewport` | optional, read-only |
| **note** | text | required, read-only |

### `PrototypesSnapshot` *(Data Shape)* · [prototype-types.ts:24–33](../../../../packages/studio/src/prototype-types.ts#L24-L33)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **slot** | number | required, read-only |
| **token** | text | required, read-only |
| **exists** | yes/no flag | required, read-only |
| **filesStamp** | text | required, read-only |
| **notesStamp** | text | required, read-only |
| **files** | list of `PrototypeFile` | required, read-only |
| **notes** | list of `PrototypeNote` | required, read-only |
| **notesError** | text | optional, read-only |

### `ProtoNoteMutationResult` *(Data Shape)* · [prototype-types.ts:49–52](../../../../packages/studio/src/prototype-types.ts#L49-L52)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | optional, read-only |
| **snapshot** | `PrototypesSnapshot` | required, read-only |

### `ProtoPin` *(Data Shape)* · [prototype-types.ts:54–61](../../../../packages/studio/src/prototype-types.ts#L54-L61)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required, read-only |
| **num** | number | required, read-only |
| **xy** | `PctPoint` | required, read-only |
| **sel** | text | optional, read-only |
| **at** | `PctPoint` | optional, read-only |
| **active** | yes/no flag | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`PctPoint`** | type | `[number, number]` | [prototype-types.ts:1](../../../../packages/studio/src/prototype-types.ts#L1) |
| **`PrototypeViewport`** | type | `"m"` | [prototype-types.ts:2](../../../../packages/studio/src/prototype-types.ts#L2) |
| **`ProtoMode`** | type | "interact" or "comment" | [prototype-types.ts:3](../../../../packages/studio/src/prototype-types.ts#L3) |
| **`ProtoTheme`** | type | "light" or "dark" | [prototype-types.ts:4](../../../../packages/studio/src/prototype-types.ts#L4) |
| **`ProtoNoteOp`** | type | `{ readonly op: "add"; readonly file: string; readonly xy: PctPoint; readonly sel?: stri… \| { readonly op: "edit"; readonly id: string; readonly note: string } \| { readonly op: "delete"; readonly id: string }` | [prototype-types.ts:35–47](../../../../packages/studio/src/prototype-types.ts#L35-L47) |
| **`ProtoToParentMessage`** | type | `{ readonly type: "vs-proto:ready"; readonly file: string; readonly title: string } \| { readonly type: "vs-proto:pick"; readonly token: string; readonly file: string; readon… \| { readonly type: "vs-proto:selectPin"; readonly token: string; readonly id: string }` | [prototype-types.ts:63–74](../../../../packages/studio/src/prototype-types.ts#L63-L74) |
| **`ParentToProtoMessage`** | type | `{ readonly type: "vs-proto:sync"; readonly token: string; readonly mode: ProtoMode; rea… \| { readonly type: "vs-proto:focus"; readonly token: string; readonly id: string; readonl…` | [prototype-types.ts:76–90](../../../../packages/studio/src/prototype-types.ts#L76-L90) |
