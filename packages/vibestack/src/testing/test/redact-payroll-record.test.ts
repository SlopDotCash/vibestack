import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts payroll-record", () => {
  it("treats payroll-record as secret", () => {
    const payload = {
      "payroll_record": "hunter2secretvalue",
      "payslip_amount": "hunter2secretvalue",
      "pay_stub_amount": "hunter2secretvalue",
      "wage_statement_amount": "hunter2secretvalue",
      "payrollRecord": "hunter2secretvalue",
      payroll_provider: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["payroll_record"]).toBe("[REDACTED]");
    expect(scrubbed["payslip_amount"]).toBe("[REDACTED]");
    expect(scrubbed["pay_stub_amount"]).toBe("[REDACTED]");
    expect(scrubbed["wage_statement_amount"]).toBe("[REDACTED]");
    expect(scrubbed["payrollRecord"]).toBe("[REDACTED]");
    expect(scrubbed.payroll_provider).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?payroll_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?payroll_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-payroll-record": "hunter2secretvalue" })["x-payroll-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
