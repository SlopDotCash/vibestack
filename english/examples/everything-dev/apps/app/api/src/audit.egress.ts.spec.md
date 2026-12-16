# Module Specification: `audit.egress.ts`

- **Source:** `examples/everything-dev/apps/app/api/src/audit.egress.ts` (TypeScript, rev `a1b07524f23e`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `AuditWebhookConfig` | readonly `baseUrl?: string`, readonly `token?: SecretWebhookToken` | `audit.egress.ts:L5-L8` |
| export interface | `AuditWebhookDelivery` | readonly `delivered: boolean`, readonly `status?: number` | `audit.egress.ts:L10-L13` |

## Behaviors

### `decodeWebhookToken` (exported function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `SecretWebhookToken`

**Execution sequence:**
1. Returns result of: Calls `Schema.decodeUnknownSync(Schemas.SecretWebhookToken)(raw)`.

<details>
<summary>Details & Provenance (`audit.egress.ts:L15-L17`, status: explained)</summary>

- Raw return type: `SecretWebhookToken`
- Source span: `examples/everything-dev/apps/app/api/src/audit.egress.ts:15-17` (offsets `480..619`, hash `deedbb16895e`)

</details>

### `resolveWebhookBaseUrl` (exported function)

- **Inputs:** `override?: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `candidate` to `override ?? process.env.AUDIT_WEBHOOK_BASE_URL ?? process.env.VIBESTACK_EMULATE_AUD…`.
2. Returns `candidate && candidate.trim().length > 0 ? candidate.replace(/\/+$/, "") : undefined`.

<details>
<summary>Details & Provenance (`audit.egress.ts:L19-L22`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `examples/everything-dev/apps/app/api/src/audit.egress.ts:19-22` (offsets `621..915`, hash `8eef3374ad04`)

</details>

### `sendAuditWebhook` (exported effect_function)

- **Inputs:** `eventType: "increment" | "decrement" | "reset"`, `state: State`, `config?: AuditWebhookConfig`
- **Contract (declared/inferred):** Returns `AuditWebhookDelivery`; no typed Effect failures

**Execution sequence:**
1. Stores as `baseUrl`: Calls `resolveWebhookBaseUrl(config?.baseUrl)`.
2. **If** `!baseUrl`:
   1. Returns result of: Calls `Effect.succeed({ delivered: false })`.
3. Sets `rawToken` to `process.env.AUDIT_WEBHOOK_TOKEN ?? "local-dev-webhook-token"`.
4. Sets `token` to `config?.token ?? decodeWebhookToken(rawToken)`.
5. Sets `endpoint` to ``${baseUrl}/webhooks/counter-audit``.
6. Returns result of: Runs Effect.tryPromise(async () => { const response = … then applies Effect.catch(() => Effect.succeed({ delivered: false })).

<details>
<summary>Details & Provenance (`audit.egress.ts:L24-L52`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<AuditWebhookDelivery, never, never>`
- Source span: `examples/everything-dev/apps/app/api/src/audit.egress.ts:24-52` (offsets `917..1937`, hash `09c0a6087bed`)

</details>
