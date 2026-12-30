import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts menopause-record", () => {
  it("treats menopause-record as secret", () => {
    const payload = {
      "menopause_symptom_record": "hunter2secretvalue",
      "hot_flash_record": "hunter2secretvalue",
      "hormone_therapy_record": "hunter2secretvalue",
      "perimenopause_record": "hunter2secretvalue",
      "menopauseSymptomRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["menopause_symptom_record"]).toBe("[REDACTED]");
    expect(scrubbed["hot_flash_record"]).toBe("[REDACTED]");
    expect(scrubbed["hormone_therapy_record"]).toBe("[REDACTED]");
    expect(scrubbed["perimenopause_record"]).toBe("[REDACTED]");
    expect(scrubbed["menopauseSymptomRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?menopause_symptom_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?menopause_symptom_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-menopause-symptom-record": "hunter2secretvalue" })["x-menopause-symptom-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
