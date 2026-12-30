import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts body-weight", () => {
  it("treats body-weight as secret", () => {
    const payload = {
      "body_weight_record": "hunter2secretvalue",
      "bmi_value": "hunter2secretvalue",
      "body_fat_percentage": "hunter2secretvalue",
      "waist_circumference_record": "hunter2secretvalue",
      "bodyWeightRecord": "hunter2secretvalue",
      weight_unit: "kg",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["body_weight_record"]).toBe("[REDACTED]");
    expect(scrubbed["bmi_value"]).toBe("[REDACTED]");
    expect(scrubbed["body_fat_percentage"]).toBe("[REDACTED]");
    expect(scrubbed["waist_circumference_record"]).toBe("[REDACTED]");
    expect(scrubbed["bodyWeightRecord"]).toBe("[REDACTED]");
    expect(scrubbed.weight_unit).toBe("kg");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?body_weight_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?body_weight_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-body-weight-record": "hunter2secretvalue" })["x-body-weight-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
