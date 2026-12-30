import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts vision-record", () => {
  it("treats vision-record as secret", () => {
    const payload = {
      "eye_exam_record": "hunter2secretvalue",
      "vision_prescription_record": "hunter2secretvalue",
      "optometry_record": "hunter2secretvalue",
      "contact_lens_prescription": "hunter2secretvalue",
      "eyeExamRecord": "hunter2secretvalue",
      optometrist_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["eye_exam_record"]).toBe("[REDACTED]");
    expect(scrubbed["vision_prescription_record"]).toBe("[REDACTED]");
    expect(scrubbed["optometry_record"]).toBe("[REDACTED]");
    expect(scrubbed["contact_lens_prescription"]).toBe("[REDACTED]");
    expect(scrubbed["eyeExamRecord"]).toBe("[REDACTED]");
    expect(scrubbed.optometrist_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?eye_exam_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?eye_exam_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-eye-exam-record": "hunter2secretvalue" })["x-eye-exam-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
