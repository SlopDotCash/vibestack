import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts identity-theft", () => {
  it("treats identity-theft as secret", () => {
    const payload = {
      "identity_theft_report_record": "hunter2secretvalue",
      "credit_freeze_record": "hunter2secretvalue",
      "fraud_alert_record": "hunter2secretvalue",
      "credit_monitoring_record": "hunter2secretvalue",
      "identityTheftReportRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["identity_theft_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["credit_freeze_record"]).toBe("[REDACTED]");
    expect(scrubbed["fraud_alert_record"]).toBe("[REDACTED]");
    expect(scrubbed["credit_monitoring_record"]).toBe("[REDACTED]");
    expect(scrubbed["identityTheftReportRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?identity_theft_report_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?identity_theft_report_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-identity-theft-report-record": "hunter2secretvalue" })["x-identity-theft-report-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
