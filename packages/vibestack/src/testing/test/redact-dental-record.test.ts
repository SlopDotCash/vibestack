import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts dental-record", () => {
  it("treats dental-record as secret", () => {
    const payload = {
      "dental_record": "hunter2secretvalue",
      "dental_treatment_record": "hunter2secretvalue",
      "orthodontic_record": "hunter2secretvalue",
      "dental_xray_record": "hunter2secretvalue",
      "dentalRecord": "hunter2secretvalue",
      dentist_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["dental_record"]).toBe("[REDACTED]");
    expect(scrubbed["dental_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["orthodontic_record"]).toBe("[REDACTED]");
    expect(scrubbed["dental_xray_record"]).toBe("[REDACTED]");
    expect(scrubbed["dentalRecord"]).toBe("[REDACTED]");
    expect(scrubbed.dentist_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?dental_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?dental_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-dental-record": "hunter2secretvalue" })["x-dental-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
