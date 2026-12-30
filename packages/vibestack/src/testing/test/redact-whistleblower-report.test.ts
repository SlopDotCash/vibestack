import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts whistleblower-report", () => {
  it("treats whistleblower-report as secret", () => {
    const payload = {
      "whistleblower_report_record": "hunter2secretvalue",
      "internal_complaint_record": "hunter2secretvalue",
      "hr_investigation_record": "hunter2secretvalue",
      "workplace_grievance_record": "hunter2secretvalue",
      "whistleblowerReportRecord": "hunter2secretvalue",
      company_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["whistleblower_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["internal_complaint_record"]).toBe("[REDACTED]");
    expect(scrubbed["hr_investigation_record"]).toBe("[REDACTED]");
    expect(scrubbed["workplace_grievance_record"]).toBe("[REDACTED]");
    expect(scrubbed["whistleblowerReportRecord"]).toBe("[REDACTED]");
    expect(scrubbed.company_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?whistleblower_report_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?whistleblower_report_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-whistleblower-report-record": "hunter2secretvalue" })["x-whistleblower-report-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
