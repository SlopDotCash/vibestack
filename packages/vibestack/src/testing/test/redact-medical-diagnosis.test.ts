import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts medical-diagnosis", () => {
  it("treats medical-diagnosis as secret", () => {
    const payload = {
      "medical_diagnosis": "hunter2secretvalue",
      "diagnosis_code": "hunter2secretvalue",
      "health_condition": "hunter2secretvalue",
      "diagnosis": "hunter2secretvalue",
      "medicalDiagnosis": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["medical_diagnosis"]).toBe("[REDACTED]");
    expect(scrubbed["diagnosis_code"]).toBe("[REDACTED]");
    expect(scrubbed["health_condition"]).toBe("[REDACTED]");
    expect(scrubbed["diagnosis"]).toBe("[REDACTED]");
    expect(scrubbed["medicalDiagnosis"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?medical_diagnosis=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?medical_diagnosis=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-medical-diagnosis": "hunter2secretvalue" })["x-medical-diagnosis"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
