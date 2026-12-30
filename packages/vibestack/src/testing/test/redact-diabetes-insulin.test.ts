import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts diabetes-insulin", () => {
  it("treats diabetes-insulin as secret", () => {
    const payload = {
      "diabetes_management_record": "hunter2secretvalue",
      "insulin_dose_record": "hunter2secretvalue",
      "insulin_pump_record": "hunter2secretvalue",
      "diabetic_care_record": "hunter2secretvalue",
      "diabetesManagementRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["diabetes_management_record"]).toBe("[REDACTED]");
    expect(scrubbed["insulin_dose_record"]).toBe("[REDACTED]");
    expect(scrubbed["insulin_pump_record"]).toBe("[REDACTED]");
    expect(scrubbed["diabetic_care_record"]).toBe("[REDACTED]");
    expect(scrubbed["diabetesManagementRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?diabetes_management_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?diabetes_management_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-diabetes-management-record": "hunter2secretvalue" })["x-diabetes-management-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
