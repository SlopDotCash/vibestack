import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts telecom-bill", () => {
  it("treats telecom-bill as secret", () => {
    const payload = {
      "phone_bill_amount": "hunter2secretvalue",
      "mobile_data_usage_record": "hunter2secretvalue",
      "telecom_bill_record": "hunter2secretvalue",
      "internet_bill_amount": "hunter2secretvalue",
      "phoneBillAmount": "hunter2secretvalue",
      telecom_provider: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["phone_bill_amount"]).toBe("[REDACTED]");
    expect(scrubbed["mobile_data_usage_record"]).toBe("[REDACTED]");
    expect(scrubbed["telecom_bill_record"]).toBe("[REDACTED]");
    expect(scrubbed["internet_bill_amount"]).toBe("[REDACTED]");
    expect(scrubbed["phoneBillAmount"]).toBe("[REDACTED]");
    expect(scrubbed.telecom_provider).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?phone_bill_amount=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?phone_bill_amount=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-phone-bill-amount": "hunter2secretvalue" })["x-phone-bill-amount"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
