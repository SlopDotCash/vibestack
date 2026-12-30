import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts autopsy-report", () => {
  it("treats autopsy-report as secret", () => {
    const payload = {
      "autopsy_report_record": "hunter2secretvalue",
      "coroner_report_record": "hunter2secretvalue",
      "cremation_record": "hunter2secretvalue",
      "cemetery_plot_record": "hunter2secretvalue",
      "autopsyReportRecord": "hunter2secretvalue",
      office_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["autopsy_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["coroner_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["cremation_record"]).toBe("[REDACTED]");
    expect(scrubbed["cemetery_plot_record"]).toBe("[REDACTED]");
    expect(scrubbed["autopsyReportRecord"]).toBe("[REDACTED]");
    expect(scrubbed.office_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?autopsy_report_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?autopsy_report_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-autopsy-report-record": "hunter2secretvalue" })["x-autopsy-report-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
