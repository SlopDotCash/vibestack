import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts erectile-dysfunction-treatment", () => {
  it("treats erectile-dysfunction-treatment as secret", () => {
    const payload = {
      "erectile_dysfunction_record": "hunter2secretvalue",
      "impotence_treatment_record": "hunter2secretvalue",
      "sexual_dysfunction_record": "hunter2secretvalue",
      "ed_clinic_record": "hunter2secretvalue",
      "erectileDysfunctionRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["erectile_dysfunction_record"]).toBe("[REDACTED]");
    expect(scrubbed["impotence_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["sexual_dysfunction_record"]).toBe("[REDACTED]");
    expect(scrubbed["ed_clinic_record"]).toBe("[REDACTED]");
    expect(scrubbed["erectileDysfunctionRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?erectile_dysfunction_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?erectile_dysfunction_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-erectile-dysfunction-record": "hunter2secretvalue" })["x-erectile-dysfunction-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
