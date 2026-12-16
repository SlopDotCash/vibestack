# audit.egress.ts

*Source: [examples/everything-dev/apps/app/api/src/audit.egress.ts](../../../../../../../examples/everything-dev/apps/app/api/src/audit.egress.ts) · TypeScript · rev `a1b07524f23e`*

## Data Shapes & Contracts

### `AuditWebhookConfig` *(Data Shape)* · [audit.egress.ts:5–8](../../../../../../../examples/everything-dev/apps/app/api/src/audit.egress.ts#L5-L8)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **baseUrl** | text | optional, read-only |
| **token** | `SecretWebhookToken` | optional, read-only |

### `AuditWebhookDelivery` *(Data Shape)* · [audit.egress.ts:10–13](../../../../../../../examples/everything-dev/apps/app/api/src/audit.egress.ts#L10-L13)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **delivered** | yes/no flag | required, read-only |
| **status** | number | optional, read-only |

## Behavior

### `decodeWebhookToken(raw)`

*Takes `raw` (text); returns `SecretWebhookToken`.*

Delegates to `Schema.decodeUnknownSync(Schemas.SecretWebhookToken)(raw)`.

*Source: [audit.egress.ts:15–17](../../../../../../../examples/everything-dev/apps/app/api/src/audit.egress.ts#L15-L17)*

### `resolveWebhookBaseUrl(override?)`

*Takes optional `override` (text); returns optional text.*

Sets the candidate to `override ?? process.env.AUDIT_WEBHOOK_BASE_URL ?? process.env.VIBESTACK_EMULATE_AUD…`, then returns whether the candidate exists and `candidate.trim().length` exceeds `0 ? candidate.replace(/\/+$/, "") : undefined`.

*Source: [audit.egress.ts:19–22](../../../../../../../examples/everything-dev/apps/app/api/src/audit.egress.ts#L19-L22)*

### `sendAuditWebhook(eventType, state, config?)`

*Takes `eventType` ("increment", "decrement", or "reset"), `state` (`State`), and optional `config` (`AuditWebhookConfig`); returns `AuditWebhookDelivery`.*

- Calls `resolveWebhookBaseUrl(config?.baseUrl)`.
- If the base URL is missing, delegates to `Effect.succeed({ delivered: false })`.
- Sets the raw token to process.env.AUDIT_WEBHOOK_TOKEN ?? "local-dev-webhook-token.
- Sets the token to `config?.token` (falling back to `decodeWebhookToken(rawToken)`).
- Sets the endpoint to ``${baseUrl}/webhooks/counter-audit``.
- Runs `Effect.tryPromise(async () => { const response = …` through `Effect.catch(() => Effect.succeed({ delivered: false }))`.

*Source: [audit.egress.ts:24–52](../../../../../../../examples/everything-dev/apps/app/api/src/audit.egress.ts#L24-L52)*
