import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts academic-transcript", () => {
  it("treats academic-transcript as secret", () => {
    const payload = {
      "academic_transcript": "hunter2secretvalue",
      "exam_score": "hunter2secretvalue",
      "report_card_grades": "hunter2secretvalue",
      "gpa_value": "hunter2secretvalue",
      "academicTranscript": "hunter2secretvalue",
      school_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["academic_transcript"]).toBe("[REDACTED]");
    expect(scrubbed["exam_score"]).toBe("[REDACTED]");
    expect(scrubbed["report_card_grades"]).toBe("[REDACTED]");
    expect(scrubbed["gpa_value"]).toBe("[REDACTED]");
    expect(scrubbed["academicTranscript"]).toBe("[REDACTED]");
    expect(scrubbed.school_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?academic_transcript=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?academic_transcript=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-academic-transcript": "hunter2secretvalue" })["x-academic-transcript"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
