import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts pension-number", () => {
  it("treats pension-number as secret", () => {
    const payload = {
      "pension_account_number": "hunter2secretvalue",
      "pension_number": "hunter2secretvalue",
      "superannuation_number": "hunter2secretvalue",
      "provident_fund_number": "hunter2secretvalue",
      "pensionAccountNumber": "hunter2secretvalue",
      pension_provider: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["pension_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["pension_number"]).toBe("[REDACTED]");
    expect(scrubbed["superannuation_number"]).toBe("[REDACTED]");
    expect(scrubbed["provident_fund_number"]).toBe("[REDACTED]");
    expect(scrubbed["pensionAccountNumber"]).toBe("[REDACTED]");
    expect(scrubbed.pension_provider).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?pension_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?pension_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-pension-number": "hunter2secretvalue" })["x-pension-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
