import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts eating-disorder-treatment", () => {
  it("treats eating-disorder-treatment as secret", () => {
    const payload = {
      "eating_disorder_treatment_record": "hunter2secretvalue",
      "anorexia_treatment_record": "hunter2secretvalue",
      "bulimia_treatment_record": "hunter2secretvalue",
      "binge_eating_treatment_record": "hunter2secretvalue",
      "eatingDisorderTreatmentRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["eating_disorder_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["anorexia_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["bulimia_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["binge_eating_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["eatingDisorderTreatmentRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?eating_disorder_treatment_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?eating_disorder_treatment_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-eating-disorder-treatment-record": "hunter2secretvalue" })["x-eating-disorder-treatment-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
