import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts hearing-audiology", () => {
  it("treats hearing-audiology as secret", () => {
    const payload = {
      "audiogram_record": "hunter2secretvalue",
      "hearing_test_record": "hunter2secretvalue",
      "hearing_aid_fitting_record": "hunter2secretvalue",
      "tinnitus_assessment_record": "hunter2secretvalue",
      "audiogramRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["audiogram_record"]).toBe("[REDACTED]");
    expect(scrubbed["hearing_test_record"]).toBe("[REDACTED]");
    expect(scrubbed["hearing_aid_fitting_record"]).toBe("[REDACTED]");
    expect(scrubbed["tinnitus_assessment_record"]).toBe("[REDACTED]");
    expect(scrubbed["audiogramRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?audiogram_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?audiogram_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-audiogram-record": "hunter2secretvalue" })["x-audiogram-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
