import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts hepatitis-treatment", () => {
  it("treats hepatitis-treatment as secret", () => {
    const payload = {
      "hepatitis_treatment_record": "hunter2secretvalue",
      "hepatitis_c_record": "hunter2secretvalue",
      "liver_disease_record": "hunter2secretvalue",
      "antiviral_treatment_record": "hunter2secretvalue",
      "hepatitisTreatmentRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["hepatitis_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["hepatitis_c_record"]).toBe("[REDACTED]");
    expect(scrubbed["liver_disease_record"]).toBe("[REDACTED]");
    expect(scrubbed["antiviral_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["hepatitisTreatmentRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?hepatitis_treatment_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?hepatitis_treatment_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-hepatitis-treatment-record": "hunter2secretvalue" })["x-hepatitis-treatment-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
