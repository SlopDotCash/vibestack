import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts reproductive-health", () => {
  it("treats reproductive-health as secret", () => {
    const payload = {
      "pregnancy_record": "hunter2secretvalue",
      "fertility_treatment_record": "hunter2secretvalue",
      "abortion_record": "hunter2secretvalue",
      "menstrual_cycle_data": "hunter2secretvalue",
      "pregnancyRecord": "hunter2secretvalue",
      provider_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["pregnancy_record"]).toBe("[REDACTED]");
    expect(scrubbed["fertility_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["abortion_record"]).toBe("[REDACTED]");
    expect(scrubbed["menstrual_cycle_data"]).toBe("[REDACTED]");
    expect(scrubbed["pregnancyRecord"]).toBe("[REDACTED]");
    expect(scrubbed.provider_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?pregnancy_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?pregnancy_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-pregnancy-record": "hunter2secretvalue" })["x-pregnancy-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
