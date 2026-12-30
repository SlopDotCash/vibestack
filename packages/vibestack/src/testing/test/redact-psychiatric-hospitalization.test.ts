import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts psychiatric-hospitalization", () => {
  it("treats psychiatric-hospitalization as secret", () => {
    const payload = {
      "psychiatric_hospitalization_record": "hunter2secretvalue",
      "involuntary_commitment_record": "hunter2secretvalue",
      "psychiatric_hold_record": "hunter2secretvalue",
      "inpatient_psychiatry_record": "hunter2secretvalue",
      "psychiatricHospitalizationRecord": "hunter2secretvalue",
      hospital_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["psychiatric_hospitalization_record"]).toBe("[REDACTED]");
    expect(scrubbed["involuntary_commitment_record"]).toBe("[REDACTED]");
    expect(scrubbed["psychiatric_hold_record"]).toBe("[REDACTED]");
    expect(scrubbed["inpatient_psychiatry_record"]).toBe("[REDACTED]");
    expect(scrubbed["psychiatricHospitalizationRecord"]).toBe("[REDACTED]");
    expect(scrubbed.hospital_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?psychiatric_hospitalization_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?psychiatric_hospitalization_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-psychiatric-hospitalization-record": "hunter2secretvalue" })["x-psychiatric-hospitalization-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
