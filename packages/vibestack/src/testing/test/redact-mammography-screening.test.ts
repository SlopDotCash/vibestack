import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts mammography-screening", () => {
  it("treats mammography-screening as secret", () => {
    const payload = {
      "mammogram_screening_record": "hunter2secretvalue",
      "colonoscopy_screening_record": "hunter2secretvalue",
      "endoscopy_procedure_record": "hunter2secretvalue",
      "cervical_screening_record": "hunter2secretvalue",
      "mammogramScreeningRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["mammogram_screening_record"]).toBe("[REDACTED]");
    expect(scrubbed["colonoscopy_screening_record"]).toBe("[REDACTED]");
    expect(scrubbed["endoscopy_procedure_record"]).toBe("[REDACTED]");
    expect(scrubbed["cervical_screening_record"]).toBe("[REDACTED]");
    expect(scrubbed["mammogramScreeningRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?mammogram_screening_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?mammogram_screening_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-mammogram-screening-record": "hunter2secretvalue" })["x-mammogram-screening-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
