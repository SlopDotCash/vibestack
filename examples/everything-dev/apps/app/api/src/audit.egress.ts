// spec/counter/index.md, "Webhook delivery credentials are secret and declassified only at the webhook egress sink"
import { Effect, Schema } from "effect";
import { declassifyToWebhook, Schemas, type SecretWebhookToken, type State } from "../gen/counter.effect.ts";

export interface AuditWebhookConfig {
  readonly baseUrl?: string;
  readonly token?: SecretWebhookToken;
}

export interface AuditWebhookDelivery {
  readonly delivered: boolean;
  readonly status?: number;
}

export function decodeWebhookToken(raw: string): SecretWebhookToken {
  return Schema.decodeUnknownSync(Schemas.SecretWebhookToken)(raw);
}

export function resolveWebhookBaseUrl(override?: string): string | undefined {
  const candidate = override ?? process.env.AUDIT_WEBHOOK_BASE_URL ?? process.env.VIBESTACK_EMULATE_AUDIT_WEBHOOK_URL;
  return candidate && candidate.trim().length > 0 ? candidate.replace(/\/+$/, "") : undefined;
}

export function sendAuditWebhook(
  eventType: "increment" | "decrement" | "reset",
  state: State,
  config?: AuditWebhookConfig,
): Effect.Effect<AuditWebhookDelivery> {
  const baseUrl = resolveWebhookBaseUrl(config?.baseUrl);
  if (!baseUrl) {
    return Effect.succeed({ delivered: false });
  }
  const rawToken = process.env.AUDIT_WEBHOOK_TOKEN ?? "local-dev-webhook-token";
  const token = config?.token ?? decodeWebhookToken(rawToken);
  const endpoint = `${baseUrl}/webhooks/counter-audit`;

  return Effect.tryPromise(async () => {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${declassifyToWebhook(token)}`,
      },
      body: JSON.stringify({
        event: eventType,
        value: state.value,
        totalUpdates: state.totalUpdates,
      }),
    });
    return { delivered: response.ok, status: response.status };
  }).pipe(Effect.catch(() => Effect.succeed({ delivered: false })));
}
