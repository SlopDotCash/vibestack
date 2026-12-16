# audit.egress.ts

*Source: [examples/everything-dev/apps/app/api/src/audit.egress.ts](../../../../../../../examples/everything-dev/apps/app/api/src/audit.egress.ts) · TypeScript · rev `a1b07524f23e`*

## Types & Contracts

- **`AuditWebhookConfig`** *(interface)* — readonly `baseUrl?: string`, readonly `token?: SecretWebhookToken` · [audit.egress.ts:5–8](../../../../../../../examples/everything-dev/apps/app/api/src/audit.egress.ts#L5-L8)
- **`AuditWebhookDelivery`** *(interface)* — readonly `delivered: boolean`, readonly `status?: number` · [audit.egress.ts:10–13](../../../../../../../examples/everything-dev/apps/app/api/src/audit.egress.ts#L10-L13)

## Behavior

### `decodeWebhookToken(raw)`

*Takes `raw` (`string`); returns `SecretWebhookToken`.*

Returns the result of `Schema.decodeUnknownSync(Schemas.SecretWebhookToken)(raw)`.

*Source: [audit.egress.ts:15–17](../../../../../../../examples/everything-dev/apps/app/api/src/audit.egress.ts#L15-L17)*

### `resolveWebhookBaseUrl(override?)`

*Takes optional `override` (`string`); returns `string | undefined`.*

Sets `candidate` to `override ?? process.env.AUDIT_WEBHOOK_BASE_URL ?? process.env.VIBESTACK_EMULATE_AUD…`, then returns `candidate && candidate.trim().length > 0 ? candidate.replace(/\/+$/, "") : undefined`.

*Source: [audit.egress.ts:19–22](../../../../../../../examples/everything-dev/apps/app/api/src/audit.egress.ts#L19-L22)*

### `sendAuditWebhook(eventType, state, config?)`

*Takes `eventType` (`"increment" | "decrement" | "reset"`), `state` (`State`), and optional `config` (`AuditWebhookConfig`); returns `AuditWebhookDelivery`.*

- Calls `resolveWebhookBaseUrl(config?.baseUrl)` (as `baseUrl`).
- If `baseUrl` is missing or false, returns the result of `Effect.succeed({ delivered: false })`.
- Sets `rawToken` to `process.env.AUDIT_WEBHOOK_TOKEN ?? "local-dev-webhook-token"`.
- Sets `token` to `config?.token ?? decodeWebhookToken(rawToken)`.
- Sets `endpoint` to ``${baseUrl}/webhooks/counter-audit``.
- Runs `Effect.tryPromise(async () => { const response = …` through `Effect.catch(() => Effect.succeed({ delivered: false }))`.

*Source: [audit.egress.ts:24–52](../../../../../../../examples/everything-dev/apps/app/api/src/audit.egress.ts#L24-L52)*
