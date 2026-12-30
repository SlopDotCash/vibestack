import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts bank-account-number", () => {
  it("treats bank-account-number as secret", () => {
    const payload = {
      "bank_account": "hunter2secretvalue",
      "bank_account_number": "hunter2secretvalue",
      "checking_account_number": "hunter2secretvalue",
      "savings_account": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["bank_account"]).toBe("[REDACTED]");
    expect(scrubbed["bank_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["checking_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["savings_account"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?bank_account_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?bank_account_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-bank-account": "hunter2secretvalue" })["x-bank-account"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
