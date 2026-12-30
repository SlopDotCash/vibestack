import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts bariatric-cosmetic-surgery", () => {
  it("treats bariatric-cosmetic-surgery as secret", () => {
    const payload = {
      "bariatric_surgery_record": "hunter2secretvalue",
      "cosmetic_surgery_record": "hunter2secretvalue",
      "breast_augmentation_record": "hunter2secretvalue",
      "gastric_bypass_record": "hunter2secretvalue",
      "bariatricSurgeryRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["bariatric_surgery_record"]).toBe("[REDACTED]");
    expect(scrubbed["cosmetic_surgery_record"]).toBe("[REDACTED]");
    expect(scrubbed["breast_augmentation_record"]).toBe("[REDACTED]");
    expect(scrubbed["gastric_bypass_record"]).toBe("[REDACTED]");
    expect(scrubbed["bariatricSurgeryRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?bariatric_surgery_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?bariatric_surgery_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-bariatric-surgery-record": "hunter2secretvalue" })["x-bariatric-surgery-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
