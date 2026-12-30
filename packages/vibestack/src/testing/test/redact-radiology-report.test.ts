import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts radiology-report", () => {
  it("treats radiology-report as secret", () => {
    const payload = {
      "radiology_report_record": "hunter2secretvalue",
      "mri_scan_result": "hunter2secretvalue",
      "ct_scan_result": "hunter2secretvalue",
      "ultrasound_report_record": "hunter2secretvalue",
      "radiologyReportRecord": "hunter2secretvalue",
      imaging_center_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["radiology_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["mri_scan_result"]).toBe("[REDACTED]");
    expect(scrubbed["ct_scan_result"]).toBe("[REDACTED]");
    expect(scrubbed["ultrasound_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["radiologyReportRecord"]).toBe("[REDACTED]");
    expect(scrubbed.imaging_center_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?radiology_report_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?radiology_report_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-radiology-report-record": "hunter2secretvalue" })["x-radiology-report-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
