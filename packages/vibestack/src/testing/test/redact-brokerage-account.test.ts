import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts brokerage-account", () => {
  it("treats brokerage-account as secret", () => {
    const payload = {
      "brokerage_account_number": "hunter2secretvalue",
      "investment_account_number": "hunter2secretvalue",
      "retirement_account_number": "hunter2secretvalue",
      "pension_account_number": "hunter2secretvalue",
      "brokerageAccountNumber": "hunter2secretvalue",
      brokerage_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["brokerage_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["investment_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["retirement_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["pension_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["brokerageAccountNumber"]).toBe("[REDACTED]");
    expect(scrubbed.brokerage_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?brokerage_account_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?brokerage_account_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-brokerage-account-number": "hunter2secretvalue" })["x-brokerage-account-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
