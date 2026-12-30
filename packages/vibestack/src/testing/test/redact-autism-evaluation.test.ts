import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts autism-evaluation", () => {
  it("treats autism-evaluation as secret", () => {
    const payload = {
      "autism_evaluation_record": "hunter2secretvalue",
      "adhd_evaluation_record": "hunter2secretvalue",
      "developmental_assessment_record": "hunter2secretvalue",
      "learning_disability_evaluation_record": "hunter2secretvalue",
      "autismEvaluationRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["autism_evaluation_record"]).toBe("[REDACTED]");
    expect(scrubbed["adhd_evaluation_record"]).toBe("[REDACTED]");
    expect(scrubbed["developmental_assessment_record"]).toBe("[REDACTED]");
    expect(scrubbed["learning_disability_evaluation_record"]).toBe("[REDACTED]");
    expect(scrubbed["autismEvaluationRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?autism_evaluation_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?autism_evaluation_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-autism-evaluation-record": "hunter2secretvalue" })["x-autism-evaluation-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
