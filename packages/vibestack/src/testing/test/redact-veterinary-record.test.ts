import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts veterinary-record", () => {
  it("treats veterinary-record as secret", () => {
    const payload = {
      "veterinary_record": "hunter2secretvalue",
      "pet_medical_record": "hunter2secretvalue",
      "pet_vaccination_record": "hunter2secretvalue",
      "animal_microchip_record": "hunter2secretvalue",
      "veterinaryRecord": "hunter2secretvalue",
      vet_clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["veterinary_record"]).toBe("[REDACTED]");
    expect(scrubbed["pet_medical_record"]).toBe("[REDACTED]");
    expect(scrubbed["pet_vaccination_record"]).toBe("[REDACTED]");
    expect(scrubbed["animal_microchip_record"]).toBe("[REDACTED]");
    expect(scrubbed["veterinaryRecord"]).toBe("[REDACTED]");
    expect(scrubbed.vet_clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?veterinary_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?veterinary_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-veterinary-record": "hunter2secretvalue" })["x-veterinary-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
