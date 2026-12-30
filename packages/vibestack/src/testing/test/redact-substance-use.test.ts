import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts substance-use", () => {
  it("treats substance-use as secret", () => {
    const payload = {
      "substance_use_record": "hunter2secretvalue",
      "addiction_treatment_record": "hunter2secretvalue",
      "drug_test_result": "hunter2secretvalue",
      "alcohol_use_history": "hunter2secretvalue",
      "substanceUseRecord": "hunter2secretvalue",
      treatment_center_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["substance_use_record"]).toBe("[REDACTED]");
    expect(scrubbed["addiction_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["drug_test_result"]).toBe("[REDACTED]");
    expect(scrubbed["alcohol_use_history"]).toBe("[REDACTED]");
    expect(scrubbed["substanceUseRecord"]).toBe("[REDACTED]");
    expect(scrubbed.treatment_center_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?substance_use_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?substance_use_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-substance-use-record": "hunter2secretvalue" })["x-substance-use-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
