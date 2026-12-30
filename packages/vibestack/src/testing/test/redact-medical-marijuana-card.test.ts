import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts medical-marijuana-card", () => {
  it("treats medical-marijuana-card as secret", () => {
    const payload = {
      "medical_marijuana_record": "hunter2secretvalue",
      "marijuana_card_record": "hunter2secretvalue",
      "cannabis_patient_record": "hunter2secretvalue",
      "medical_cannabis_record": "hunter2secretvalue",
      "medicalMarijuanaRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["medical_marijuana_record"]).toBe("[REDACTED]");
    expect(scrubbed["marijuana_card_record"]).toBe("[REDACTED]");
    expect(scrubbed["cannabis_patient_record"]).toBe("[REDACTED]");
    expect(scrubbed["medical_cannabis_record"]).toBe("[REDACTED]");
    expect(scrubbed["medicalMarijuanaRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?medical_marijuana_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?medical_marijuana_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-medical-marijuana-record": "hunter2secretvalue" })["x-medical-marijuana-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
