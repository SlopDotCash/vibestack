import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts pathology-biopsy", () => {
  it("treats pathology-biopsy as secret", () => {
    const payload = {
      "pathology_report_record": "hunter2secretvalue",
      "biopsy_result_record": "hunter2secretvalue",
      "cytology_report_record": "hunter2secretvalue",
      "histopathology_record": "hunter2secretvalue",
      "pathologyReportRecord": "hunter2secretvalue",
      lab_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["pathology_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["biopsy_result_record"]).toBe("[REDACTED]");
    expect(scrubbed["cytology_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["histopathology_record"]).toBe("[REDACTED]");
    expect(scrubbed["pathologyReportRecord"]).toBe("[REDACTED]");
    expect(scrubbed.lab_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?pathology_report_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?pathology_report_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-pathology-report-record": "hunter2secretvalue" })["x-pathology-report-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
