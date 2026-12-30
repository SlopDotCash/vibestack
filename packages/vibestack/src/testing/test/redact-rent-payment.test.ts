import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts rent-payment", () => {
  it("treats rent-payment as secret", () => {
    const payload = {
      "rent_amount_record": "hunter2secretvalue",
      "rental_payment_history": "hunter2secretvalue",
      "lease_agreement_record": "hunter2secretvalue",
      "tenant_payment_record": "hunter2secretvalue",
      "rentAmountRecord": "hunter2secretvalue",
      landlord_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["rent_amount_record"]).toBe("[REDACTED]");
    expect(scrubbed["rental_payment_history"]).toBe("[REDACTED]");
    expect(scrubbed["lease_agreement_record"]).toBe("[REDACTED]");
    expect(scrubbed["tenant_payment_record"]).toBe("[REDACTED]");
    expect(scrubbed["rentAmountRecord"]).toBe("[REDACTED]");
    expect(scrubbed.landlord_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?rent_amount_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?rent_amount_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-rent-amount-record": "hunter2secretvalue" })["x-rent-amount-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
