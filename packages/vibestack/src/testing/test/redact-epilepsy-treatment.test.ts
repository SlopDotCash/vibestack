import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts epilepsy-treatment", () => {
  it("treats epilepsy-treatment as secret", () => {
    const payload = {
      "epilepsy_treatment_record": "hunter2secretvalue",
      "seizure_log_record": "hunter2secretvalue",
      "eeg_monitoring_record": "hunter2secretvalue",
      "anticonvulsant_record": "hunter2secretvalue",
      "epilepsyTreatmentRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["epilepsy_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["seizure_log_record"]).toBe("[REDACTED]");
    expect(scrubbed["eeg_monitoring_record"]).toBe("[REDACTED]");
    expect(scrubbed["anticonvulsant_record"]).toBe("[REDACTED]");
    expect(scrubbed["epilepsyTreatmentRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?epilepsy_treatment_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?epilepsy_treatment_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-epilepsy-treatment-record": "hunter2secretvalue" })["x-epilepsy-treatment-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
