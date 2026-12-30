import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts ptsd-brain-injury", () => {
  it("treats ptsd-brain-injury as secret", () => {
    const payload = {
      "ptsd_treatment_record": "hunter2secretvalue",
      "traumatic_brain_injury_record": "hunter2secretvalue",
      "spinal_cord_injury_record": "hunter2secretvalue",
      "burn_rehabilitation_record": "hunter2secretvalue",
      "ptsdTreatmentRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["ptsd_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["traumatic_brain_injury_record"]).toBe("[REDACTED]");
    expect(scrubbed["spinal_cord_injury_record"]).toBe("[REDACTED]");
    expect(scrubbed["burn_rehabilitation_record"]).toBe("[REDACTED]");
    expect(scrubbed["ptsdTreatmentRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?ptsd_treatment_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?ptsd_treatment_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-ptsd-treatment-record": "hunter2secretvalue" })["x-ptsd-treatment-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
