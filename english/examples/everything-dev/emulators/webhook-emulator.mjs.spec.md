# Module Specification: `webhook-emulator.mjs`

- **Source:** `examples/everything-dev/emulators/webhook-emulator.mjs` (TypeScript, rev `e577508ff2e5`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `startWebhookEmulator` (exported function)

- **Inputs:** `options: {}`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `createEmulatorServer({ options: { host: options.host ?? "127.0.0.1", port: options.port…`.

<details>
<summary>Details & Provenance (`webhook-emulator.mjs:L3-L32`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/emulators/webhook-emulator.mjs:3-32` (offsets `69..1241`, hash `37fbc8393aed`)

</details>
