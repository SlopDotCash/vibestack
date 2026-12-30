import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts tax-return", () => {
  it("treats tax-return as secret", () => {
    const payload = {
      "tax_return": "hunter2secretvalue",
      "tax_refund_amount": "hunter2secretvalue",
      "tax_withholding_amount": "hunter2secretvalue",
      "taxable_income": "hunter2secretvalue",
      "taxReturn": "hunter2secretvalue",
      tax_year: "2025",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["tax_return"]).toBe("[REDACTED]");
    expect(scrubbed["tax_refund_amount"]).toBe("[REDACTED]");
    expect(scrubbed["tax_withholding_amount"]).toBe("[REDACTED]");
    expect(scrubbed["taxable_income"]).toBe("[REDACTED]");
    expect(scrubbed["taxReturn"]).toBe("[REDACTED]");
    expect(scrubbed.tax_year).toBe("2025");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?tax_return=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?tax_return=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-tax-return": "hunter2secretvalue" })["x-tax-return"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
