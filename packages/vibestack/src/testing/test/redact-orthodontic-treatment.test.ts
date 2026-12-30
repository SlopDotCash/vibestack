import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts orthodontic-treatment", () => {
  it("treats orthodontic-treatment as secret", () => {
    const payload = {
      "orthodontic_treatment_record": "hunter2secretvalue",
      "braces_treatment_record": "hunter2secretvalue",
      "clear_aligner_treatment_record": "hunter2secretvalue",
      "retainer_fitting_record": "hunter2secretvalue",
      "orthodonticTreatmentRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["orthodontic_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["braces_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["clear_aligner_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["retainer_fitting_record"]).toBe("[REDACTED]");
    expect(scrubbed["orthodonticTreatmentRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?orthodontic_treatment_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?orthodontic_treatment_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-orthodontic-treatment-record": "hunter2secretvalue" })["x-orthodontic-treatment-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
