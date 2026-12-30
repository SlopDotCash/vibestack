import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts subscription-billing", () => {
  it("treats subscription-billing as secret", () => {
    const payload = {
      "subscription_billing_record": "hunter2secretvalue",
      "recurring_payment_record": "hunter2secretvalue",
      "subscription_payment_amount": "hunter2secretvalue",
      "billing_history_record": "hunter2secretvalue",
      "subscriptionBillingRecord": "hunter2secretvalue",
      service_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["subscription_billing_record"]).toBe("[REDACTED]");
    expect(scrubbed["recurring_payment_record"]).toBe("[REDACTED]");
    expect(scrubbed["subscription_payment_amount"]).toBe("[REDACTED]");
    expect(scrubbed["billing_history_record"]).toBe("[REDACTED]");
    expect(scrubbed["subscriptionBillingRecord"]).toBe("[REDACTED]");
    expect(scrubbed.service_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?subscription_billing_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?subscription_billing_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-subscription-billing-record": "hunter2secretvalue" })["x-subscription-billing-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
