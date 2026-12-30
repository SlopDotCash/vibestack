import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts payday-pawn-loan", () => {
  it("treats payday-pawn-loan as secret", () => {
    const payload = {
      "payday_loan_record": "hunter2secretvalue",
      "pawn_loan_record": "hunter2secretvalue",
      "payday_lender_record": "hunter2secretvalue",
      "pawn_ticket_record": "hunter2secretvalue",
      "paydayLoanRecord": "hunter2secretvalue",
      company_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["payday_loan_record"]).toBe("[REDACTED]");
    expect(scrubbed["pawn_loan_record"]).toBe("[REDACTED]");
    expect(scrubbed["payday_lender_record"]).toBe("[REDACTED]");
    expect(scrubbed["pawn_ticket_record"]).toBe("[REDACTED]");
    expect(scrubbed["paydayLoanRecord"]).toBe("[REDACTED]");
    expect(scrubbed.company_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?payday_loan_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?payday_loan_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-payday-loan-record": "hunter2secretvalue" })["x-payday-loan-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
