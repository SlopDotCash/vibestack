import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts polygraph-examination", () => {
  it("treats polygraph-examination as secret", () => {
    const payload = {
      "polygraph_examination_record": "hunter2secretvalue",
      "lie_detector_test_record": "hunter2secretvalue",
      "polygraph_result_record": "hunter2secretvalue",
      "voice_stress_analysis_record": "hunter2secretvalue",
      "polygraphExaminationRecord": "hunter2secretvalue",
      examiner_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["polygraph_examination_record"]).toBe("[REDACTED]");
    expect(scrubbed["lie_detector_test_record"]).toBe("[REDACTED]");
    expect(scrubbed["polygraph_result_record"]).toBe("[REDACTED]");
    expect(scrubbed["voice_stress_analysis_record"]).toBe("[REDACTED]");
    expect(scrubbed["polygraphExaminationRecord"]).toBe("[REDACTED]");
    expect(scrubbed.examiner_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?polygraph_examination_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?polygraph_examination_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-polygraph-examination-record": "hunter2secretvalue" })["x-polygraph-examination-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
