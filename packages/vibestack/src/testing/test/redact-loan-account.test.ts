import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts loan-account", () => {
  it("treats loan-account as secret", () => {
    const payload = {
      "loan_account_number": "hunter2secretvalue",
      "mortgage_account_number": "hunter2secretvalue",
      "auto_loan_number": "hunter2secretvalue",
      "personal_loan_number": "hunter2secretvalue",
      "loanAccountNumber": "hunter2secretvalue",
      loan_type: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["loan_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["mortgage_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["auto_loan_number"]).toBe("[REDACTED]");
    expect(scrubbed["personal_loan_number"]).toBe("[REDACTED]");
    expect(scrubbed["loanAccountNumber"]).toBe("[REDACTED]");
    expect(scrubbed.loan_type).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?loan_account_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?loan_account_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-loan-account-number": "hunter2secretvalue" })["x-loan-account-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
