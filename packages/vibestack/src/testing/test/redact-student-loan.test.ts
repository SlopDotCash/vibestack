import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts student-loan", () => {
  it("treats student-loan as secret", () => {
    const payload = {
      "student_loan_balance": "hunter2secretvalue",
      "tuition_amount": "hunter2secretvalue",
      "scholarship_amount": "hunter2secretvalue",
      "financial_aid_record": "hunter2secretvalue",
      "studentLoanBalance": "hunter2secretvalue",
      university_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["student_loan_balance"]).toBe("[REDACTED]");
    expect(scrubbed["tuition_amount"]).toBe("[REDACTED]");
    expect(scrubbed["scholarship_amount"]).toBe("[REDACTED]");
    expect(scrubbed["financial_aid_record"]).toBe("[REDACTED]");
    expect(scrubbed["studentLoanBalance"]).toBe("[REDACTED]");
    expect(scrubbed.university_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?student_loan_balance=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?student_loan_balance=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-student-loan-balance": "hunter2secretvalue" })["x-student-loan-balance"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
