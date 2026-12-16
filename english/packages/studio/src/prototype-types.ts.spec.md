# prototype-types.ts

*Source: [packages/studio/src/prototype-types.ts](../../../../packages/studio/src/prototype-types.ts) · TypeScript · rev `f117d86fe79f`*

## Types & Contracts

- **`PctPoint`** *(type)* — readonly [number, number] · [prototype-types.ts:1](../../../../packages/studio/src/prototype-types.ts#L1)
- **`PrototypeViewport`** *(type)* — "m" · [prototype-types.ts:2](../../../../packages/studio/src/prototype-types.ts#L2)
- **`ProtoMode`** *(type)* — "interact" | "comment" · [prototype-types.ts:3](../../../../packages/studio/src/prototype-types.ts#L3)
- **`ProtoTheme`** *(type)* — "light" | "dark" · [prototype-types.ts:4](../../../../packages/studio/src/prototype-types.ts#L4)
- **`PrototypeFile`** *(interface)* — readonly `file: string`, readonly `title: string`, readonly `openNotes: number`, readonly `stories?: readonly string[]` · [prototype-types.ts:6–11](../../../../packages/studio/src/prototype-types.ts#L6-L11)
- **`PrototypeNote`** *(interface)* — readonly `id: string`, readonly `file: string`, readonly `xy: PctPoint`, readonly `sel?: string`, readonly `txt?: string`, readonly `at?: PctPoint`, readonly `vp?: PrototypeViewport`, readonly `note: string` · [prototype-types.ts:13–22](../../../../packages/studio/src/prototype-types.ts#L13-L22)
- **`PrototypesSnapshot`** *(interface)* — readonly `slot: number`, readonly `token: string`, readonly `exists: boolean`, readonly `filesStamp: string`, readonly `notesStamp: string`, readonly `files: readonly PrototypeFile[]`, readonly `notes: readonly PrototypeNote[]`, readonly `notesError?: string` · [prototype-types.ts:24–33](../../../../packages/studio/src/prototype-types.ts#L24-L33)
- **`ProtoNoteOp`** *(type)* — { readonly op: "add"; readonly file: string; readonly xy: PctPoint; readonly sel?: stri… | { readonly op: "edit"; readonly id: string; readonly note: string } | { readonly op: "delete"; readonly id: string } · [prototype-types.ts:35–47](../../../../packages/studio/src/prototype-types.ts#L35-L47)
- **`ProtoNoteMutationResult`** *(interface)* — readonly `id?: string`, readonly `snapshot: PrototypesSnapshot` · [prototype-types.ts:49–52](../../../../packages/studio/src/prototype-types.ts#L49-L52)
- **`ProtoPin`** *(interface)* — readonly `id: string`, readonly `num: number`, readonly `xy: PctPoint`, readonly `sel?: string`, readonly `at?: PctPoint`, readonly `active: boolean` · [prototype-types.ts:54–61](../../../../packages/studio/src/prototype-types.ts#L54-L61)
- **`ProtoToParentMessage`** *(type)* — { readonly type: "vs-proto:ready"; readonly file: string; readonly title: string } | { readonly type: "vs-proto:pick"; readonly token: string; readonly file: string; readon… | { readonly type: "vs-proto:selectPin"; readonly token: string; readonly id: string } · [prototype-types.ts:63–74](../../../../packages/studio/src/prototype-types.ts#L63-L74)
- **`ParentToProtoMessage`** *(type)* — { readonly type: "vs-proto:sync"; readonly token: string; readonly mode: ProtoMode; rea… | { readonly type: "vs-proto:focus"; readonly token: string; readonly id: string; readonl… · [prototype-types.ts:76–90](../../../../packages/studio/src/prototype-types.ts#L76-L90)
