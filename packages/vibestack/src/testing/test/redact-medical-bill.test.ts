import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts medical-bill", () => {
  it("treats medical-bill as secret", () => {
    const payload = {
      "medical_bill_amount": "hunter2secretvalue",
      "hospital_bill_record": "hunter2secretvalue",
      "ambulance_bill_amount": "hunter2secretvalue",
      "medical_invoice_record": "hunter2secretvalue",
      "medicalBillAmount": "hunter2secretvalue",
      hospital_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["medical_bill_amount"]).toBe("[REDACTED]");
    expect(scrubbed["hospital_bill_record"]).toBe("[REDACTED]");
    expect(scrubbed["ambulance_bill_amount"]).toBe("[REDACTED]");
    expect(scrubbed["medical_invoice_record"]).toBe("[REDACTED]");
    expect(scrubbed["medicalBillAmount"]).toBe("[REDACTED]");
    expect(scrubbed.hospital_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?medical_bill_amount=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?medical_bill_amount=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-medical-bill-amount": "hunter2secretvalue" })["x-medical-bill-amount"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
