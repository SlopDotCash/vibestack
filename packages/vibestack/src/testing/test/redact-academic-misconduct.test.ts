import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts academic-misconduct", () => {
  it("treats academic-misconduct as secret", () => {
    const payload = {
      "academic_misconduct_record": "hunter2secretvalue",
      "plagiarism_record": "hunter2secretvalue",
      "academic_probation_record": "hunter2secretvalue",
      "grade_appeal_record": "hunter2secretvalue",
      "academicMisconductRecord": "hunter2secretvalue",
      school_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["academic_misconduct_record"]).toBe("[REDACTED]");
    expect(scrubbed["plagiarism_record"]).toBe("[REDACTED]");
    expect(scrubbed["academic_probation_record"]).toBe("[REDACTED]");
    expect(scrubbed["grade_appeal_record"]).toBe("[REDACTED]");
    expect(scrubbed["academicMisconductRecord"]).toBe("[REDACTED]");
    expect(scrubbed.school_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?academic_misconduct_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?academic_misconduct_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-academic-misconduct-record": "hunter2secretvalue" })["x-academic-misconduct-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
