import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts drug-screening", () => {
  it("treats drug-screening as secret", () => {
    const payload = {
      "drug_screening_result_record": "hunter2secretvalue",
      "urine_drug_screen_record": "hunter2secretvalue",
      "hair_follicle_test_record": "hunter2secretvalue",
      "breath_alcohol_test_record": "hunter2secretvalue",
      "drugScreeningResultRecord": "hunter2secretvalue",
      lab_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["drug_screening_result_record"]).toBe("[REDACTED]");
    expect(scrubbed["urine_drug_screen_record"]).toBe("[REDACTED]");
    expect(scrubbed["hair_follicle_test_record"]).toBe("[REDACTED]");
    expect(scrubbed["breath_alcohol_test_record"]).toBe("[REDACTED]");
    expect(scrubbed["drugScreeningResultRecord"]).toBe("[REDACTED]");
    expect(scrubbed.lab_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?drug_screening_result_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?drug_screening_result_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-drug-screening-result-record": "hunter2secretvalue" })["x-drug-screening-result-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
