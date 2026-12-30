import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts gender-affirming-hormone-therapy", () => {
  it("treats gender-affirming-hormone-therapy as secret", () => {
    const payload = {
      "gender_affirming_care_record": "hunter2secretvalue",
      "hormone_therapy_record": "hunter2secretvalue",
      "testosterone_therapy_record": "hunter2secretvalue",
      "estrogen_therapy_record": "hunter2secretvalue",
      "genderAffirmingCareRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["gender_affirming_care_record"]).toBe("[REDACTED]");
    expect(scrubbed["hormone_therapy_record"]).toBe("[REDACTED]");
    expect(scrubbed["testosterone_therapy_record"]).toBe("[REDACTED]");
    expect(scrubbed["estrogen_therapy_record"]).toBe("[REDACTED]");
    expect(scrubbed["genderAffirmingCareRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?gender_affirming_care_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?gender_affirming_care_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-gender-affirming-care-record": "hunter2secretvalue" })["x-gender-affirming-care-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
