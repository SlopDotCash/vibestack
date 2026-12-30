import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts abortion-record", () => {
  it("treats abortion-record as secret", () => {
    const payload = {
      "abortion_record": "hunter2secretvalue",
      "abortion_care_record": "hunter2secretvalue",
      "pregnancy_termination_record": "hunter2secretvalue",
      "abortion_clinic_record": "hunter2secretvalue",
      "abortionRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["abortion_record"]).toBe("[REDACTED]");
    expect(scrubbed["abortion_care_record"]).toBe("[REDACTED]");
    expect(scrubbed["pregnancy_termination_record"]).toBe("[REDACTED]");
    expect(scrubbed["abortion_clinic_record"]).toBe("[REDACTED]");
    expect(scrubbed["abortionRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?abortion_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?abortion_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-abortion-record": "hunter2secretvalue" })["x-abortion-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
