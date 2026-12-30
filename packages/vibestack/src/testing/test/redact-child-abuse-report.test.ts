import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts child-abuse-report", () => {
  it("treats child-abuse-report as secret", () => {
    const payload = {
      "child_abuse_report_record": "hunter2secretvalue",
      "child_neglect_report_record": "hunter2secretvalue",
      "elder_abuse_report_record": "hunter2secretvalue",
      "abuse_investigation_record": "hunter2secretvalue",
      "childAbuseReportRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["child_abuse_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["child_neglect_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["elder_abuse_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["abuse_investigation_record"]).toBe("[REDACTED]");
    expect(scrubbed["childAbuseReportRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?child_abuse_report_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?child_abuse_report_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-child-abuse-report-record": "hunter2secretvalue" })["x-child-abuse-report-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
