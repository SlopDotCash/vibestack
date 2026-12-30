import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts medical-record-number", () => {
  it("treats medical-record-number as secret", () => {
    const payload = {
      "medical_record_number": "hunter2secretvalue",
      "medical_record_no": "hunter2secretvalue",
      "mrn": "hunter2secretvalue",
      "patient_record_number": "hunter2secretvalue",
      "medicalRecordNumber": "hunter2secretvalue",
      medical_record_count: "3",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["medical_record_number"]).toBe("[REDACTED]");
    expect(scrubbed["medical_record_no"]).toBe("[REDACTED]");
    expect(scrubbed["mrn"]).toBe("[REDACTED]");
    expect(scrubbed["patient_record_number"]).toBe("[REDACTED]");
    expect(scrubbed["medicalRecordNumber"]).toBe("[REDACTED]");
    expect(scrubbed.medical_record_count).toBe("3");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?medical_record_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?medical_record_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-medical-record-number": "hunter2secretvalue" })["x-medical-record-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
