import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts credit-report", () => {
  it("treats credit-report as secret", () => {
    const payload = {
      "credit_report_record": "hunter2secretvalue",
      "credit_history_record": "hunter2secretvalue",
      "credit_limit_amount": "hunter2secretvalue",
      "credit_utilization_rate": "hunter2secretvalue",
      "creditReportRecord": "hunter2secretvalue",
      credit_bureau_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["credit_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["credit_history_record"]).toBe("[REDACTED]");
    expect(scrubbed["credit_limit_amount"]).toBe("[REDACTED]");
    expect(scrubbed["credit_utilization_rate"]).toBe("[REDACTED]");
    expect(scrubbed["creditReportRecord"]).toBe("[REDACTED]");
    expect(scrubbed.credit_bureau_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?credit_report_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?credit_report_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-credit-report-record": "hunter2secretvalue" })["x-credit-report-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
