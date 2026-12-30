import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts expense-report", () => {
  it("treats expense-report as secret", () => {
    const payload = {
      "expense_report": "hunter2secretvalue",
      "reimbursement_amount": "hunter2secretvalue",
      "travel_expense_record": "hunter2secretvalue",
      "per_diem_amount": "hunter2secretvalue",
      "expenseReport": "hunter2secretvalue",
      expense_category: "travel",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["expense_report"]).toBe("[REDACTED]");
    expect(scrubbed["reimbursement_amount"]).toBe("[REDACTED]");
    expect(scrubbed["travel_expense_record"]).toBe("[REDACTED]");
    expect(scrubbed["per_diem_amount"]).toBe("[REDACTED]");
    expect(scrubbed["expenseReport"]).toBe("[REDACTED]");
    expect(scrubbed.expense_category).toBe("travel");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?expense_report=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?expense_report=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-expense-report": "hunter2secretvalue" })["x-expense-report"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
