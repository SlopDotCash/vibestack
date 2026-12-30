import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts physical-therapy", () => {
  it("treats physical-therapy as secret", () => {
    const payload = {
      "physical_therapy_record": "hunter2secretvalue",
      "occupational_therapy_record": "hunter2secretvalue",
      "speech_therapy_record": "hunter2secretvalue",
      "rehabilitation_plan_record": "hunter2secretvalue",
      "physicalTherapyRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["physical_therapy_record"]).toBe("[REDACTED]");
    expect(scrubbed["occupational_therapy_record"]).toBe("[REDACTED]");
    expect(scrubbed["speech_therapy_record"]).toBe("[REDACTED]");
    expect(scrubbed["rehabilitation_plan_record"]).toBe("[REDACTED]");
    expect(scrubbed["physicalTherapyRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?physical_therapy_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?physical_therapy_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-physical-therapy-record": "hunter2secretvalue" })["x-physical-therapy-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
