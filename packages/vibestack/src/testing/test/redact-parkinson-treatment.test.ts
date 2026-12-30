import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts parkinson-treatment", () => {
  it("treats parkinson-treatment as secret", () => {
    const payload = {
      "parkinson_treatment_record": "hunter2secretvalue",
      "parkinson_disease_record": "hunter2secretvalue",
      "tremor_treatment_record": "hunter2secretvalue",
      "deep_brain_stimulation_record": "hunter2secretvalue",
      "parkinsonTreatmentRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["parkinson_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["parkinson_disease_record"]).toBe("[REDACTED]");
    expect(scrubbed["tremor_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["deep_brain_stimulation_record"]).toBe("[REDACTED]");
    expect(scrubbed["parkinsonTreatmentRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?parkinson_treatment_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?parkinson_treatment_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-parkinson-treatment-record": "hunter2secretvalue" })["x-parkinson-treatment-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
