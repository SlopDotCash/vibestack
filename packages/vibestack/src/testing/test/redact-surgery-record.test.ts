import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts surgery-record", () => {
  it("treats surgery-record as secret", () => {
    const payload = {
      "surgery_record": "hunter2secretvalue",
      "operative_report_record": "hunter2secretvalue",
      "anesthesia_record": "hunter2secretvalue",
      "surgical_procedure_record": "hunter2secretvalue",
      "surgeryRecord": "hunter2secretvalue",
      hospital_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["surgery_record"]).toBe("[REDACTED]");
    expect(scrubbed["operative_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["anesthesia_record"]).toBe("[REDACTED]");
    expect(scrubbed["surgical_procedure_record"]).toBe("[REDACTED]");
    expect(scrubbed["surgeryRecord"]).toBe("[REDACTED]");
    expect(scrubbed.hospital_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?surgery_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?surgery_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-surgery-record": "hunter2secretvalue" })["x-surgery-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
