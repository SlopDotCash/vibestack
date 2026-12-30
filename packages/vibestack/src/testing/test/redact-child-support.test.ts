import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts child-support", () => {
  it("treats child-support as secret", () => {
    const payload = {
      "child_support_amount": "hunter2secretvalue",
      "child_support_payment_record": "hunter2secretvalue",
      "alimony_payment_amount": "hunter2secretvalue",
      "spousal_support_record": "hunter2secretvalue",
      "childSupportAmount": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["child_support_amount"]).toBe("[REDACTED]");
    expect(scrubbed["child_support_payment_record"]).toBe("[REDACTED]");
    expect(scrubbed["alimony_payment_amount"]).toBe("[REDACTED]");
    expect(scrubbed["spousal_support_record"]).toBe("[REDACTED]");
    expect(scrubbed["childSupportAmount"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?child_support_amount=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?child_support_amount=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-child-support-amount": "hunter2secretvalue" })["x-child-support-amount"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
