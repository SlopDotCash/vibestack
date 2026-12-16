# Module Specification: `prototype-types.ts`

- **Source:** `packages/studio/src/prototype-types.ts` (TypeScript, rev `f117d86fe79f`)
- **Coverage:** 12 explained · 0 partial · 0 opaque (12 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `PctPoint` | readonly [number, number] | `prototype-types.ts:L1` |
| export type | `PrototypeViewport` | "m" | `prototype-types.ts:L2` |
| export type | `ProtoMode` | "interact" \| "comment" | `prototype-types.ts:L3` |
| export type | `ProtoTheme` | "light" \| "dark" | `prototype-types.ts:L4` |
| export interface | `PrototypeFile` | readonly `file: string`, readonly `title: string`, readonly `openNotes: number`, readonly `stories?: readonly string[]` | `prototype-types.ts:L6-L11` |
| export interface | `PrototypeNote` | readonly `id: string`, readonly `file: string`, readonly `xy: PctPoint`, readonly `sel?: string`, readonly `txt?: string`, readonly `at?: PctPoint`, readonly `vp?: PrototypeViewport`, readonly `note: string` | `prototype-types.ts:L13-L22` |
| export interface | `PrototypesSnapshot` | readonly `slot: number`, readonly `token: string`, readonly `exists: boolean`, readonly `filesStamp: string`, readonly `notesStamp: string`, readonly `files: readonly PrototypeFile[]`, readonly `notes: readonly PrototypeNote[]`, readonly `notesError?: string` | `prototype-types.ts:L24-L33` |
| export type | `ProtoNoteOp` | \| { readonly op: "add"; readonly file: string; readonly xy: PctPoint; readonly sel?: string; readonly txt?: string; rea… | `prototype-types.ts:L35-L47` |
| export interface | `ProtoNoteMutationResult` | readonly `id?: string`, readonly `snapshot: PrototypesSnapshot` | `prototype-types.ts:L49-L52` |
| export interface | `ProtoPin` | readonly `id: string`, readonly `num: number`, readonly `xy: PctPoint`, readonly `sel?: string`, readonly `at?: PctPoint`, readonly `active: boolean` | `prototype-types.ts:L54-L61` |
| export type | `ProtoToParentMessage` | \| { readonly type: "vs-proto:ready"; readonly file: string; readonly title: string } \| { readonly type: "vs-proto:pick"… | `prototype-types.ts:L63-L74` |
| export type | `ParentToProtoMessage` | \| { readonly type: "vs-proto:sync"; readonly token: string; readonly mode: ProtoMode; readonly pins: readonly ProtoPin[… | `prototype-types.ts:L76-L90` |
