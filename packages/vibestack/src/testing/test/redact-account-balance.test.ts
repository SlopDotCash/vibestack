import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts account-balance", () => {
  it("treats account-balance as secret", () => {
    const payload = {
      "account_balance": "hunter2secretvalue",
      "bank_balance": "hunter2secretvalue",
      "current_balance": "hunter2secretvalue",
      "available_balance": "hunter2secretvalue",
      "accountBalance": "hunter2secretvalue",
      balance_currency: "USD",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["account_balance"]).toBe("[REDACTED]");
    expect(scrubbed["bank_balance"]).toBe("[REDACTED]");
    expect(scrubbed["current_balance"]).toBe("[REDACTED]");
    expect(scrubbed["available_balance"]).toBe("[REDACTED]");
    expect(scrubbed["accountBalance"]).toBe("[REDACTED]");
    expect(scrubbed.balance_currency).toBe("USD");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?account_balance=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?account_balance=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-account-balance": "hunter2secretvalue" })["x-account-balance"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
