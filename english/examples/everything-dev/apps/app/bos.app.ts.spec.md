# Module Specification: `bos.app.ts`

- **Source:** `examples/everything-dev/apps/app/bos.app.ts` (TypeScript, rev `6949e74eb9c5`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `bosApp` (exported value)

- **Contract (declared/inferred):** Returns `{ readonly id: "everything-dev"; readonly apiDir: "./api"; readonly uiDir: "./ui"; readonly mounts: any; readonly endpoints: any; readonly declaredMounts: any; readonly contract: …`

**Execution sequence:**
1. Sets `bosApp` to `{ id: "everything-dev", apiDir: "./api", uiDir: "./ui", mounts: assertEveryMounts([…`.

<details>
<summary>Details & Provenance (`bos.app.ts:L6-L16`, status: explained)</summary>

- Raw return type: `{ readonly id: "everything-dev"; readonly apiDir: "./api"; readonly uiDir: "./ui"; readonly mounts: any; readonly endpoints: any; readonly declaredMounts: any; readonly contract: …`
- Source span: `examples/everything-dev/apps/app/bos.app.ts:6-16` (offsets `285..644`, hash `9685ee535c0e`)

</details>
