import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts medicaid-enrollment", () => {
  it("treats medicaid-enrollment as secret", () => {
    const payload = {
      "medicaid_enrollment_record": "hunter2secretvalue",
      "medicare_enrollment_record": "hunter2secretvalue",
      "chip_enrollment_record": "hunter2secretvalue",
      "health_coverage_eligibility_record": "hunter2secretvalue",
      "medicaidEnrollmentRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["medicaid_enrollment_record"]).toBe("[REDACTED]");
    expect(scrubbed["medicare_enrollment_record"]).toBe("[REDACTED]");
    expect(scrubbed["chip_enrollment_record"]).toBe("[REDACTED]");
    expect(scrubbed["health_coverage_eligibility_record"]).toBe("[REDACTED]");
    expect(scrubbed["medicaidEnrollmentRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?medicaid_enrollment_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?medicaid_enrollment_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-medicaid-enrollment-record": "hunter2secretvalue" })["x-medicaid-enrollment-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
