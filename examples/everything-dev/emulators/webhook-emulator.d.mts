import type { RunningEmulator } from "vibestack/emulate";

export interface WebhookDelivery {
  readonly event: string;
  readonly value: number;
  readonly totalUpdates: number;
  readonly hasBearerAuth: boolean;
}

export interface WebhookEmulatorState {
  readonly deliveries: readonly WebhookDelivery[];
}

export interface StartWebhookEmulatorOptions {
  readonly host?: string;
  readonly port?: number;
}

export declare function startWebhookEmulator(
  options?: StartWebhookEmulatorOptions,
): Promise<RunningEmulator<WebhookEmulatorState>>;
