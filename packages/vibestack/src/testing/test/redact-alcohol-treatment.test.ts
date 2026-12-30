import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts alcohol-treatment", () => {
  it("treats alcohol-treatment as secret", () => {
    const payload = {
      "alcohol_treatment_record": "hunter2secretvalue",
      "detox_program_record": "hunter2secretvalue",
      "sober_living_record": "hunter2secretvalue",
      "recovery_meeting_attendance_record": "hunter2secretvalue",
      "alcoholTreatmentRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["alcohol_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["detox_program_record"]).toBe("[REDACTED]");
    expect(scrubbed["sober_living_record"]).toBe("[REDACTED]");
    expect(scrubbed["recovery_meeting_attendance_record"]).toBe("[REDACTED]");
    expect(scrubbed["alcoholTreatmentRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?alcohol_treatment_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?alcohol_treatment_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-alcohol-treatment-record": "hunter2secretvalue" })["x-alcohol-treatment-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
