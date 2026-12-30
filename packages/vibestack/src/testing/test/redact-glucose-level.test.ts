import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts glucose-level", () => {
  it("treats glucose-level as secret", () => {
    const payload = {
      "glucose_level_record": "hunter2secretvalue",
      "blood_sugar_record": "hunter2secretvalue",
      "a1c_value_record": "hunter2secretvalue",
      "continuous_glucose_data": "hunter2secretvalue",
      "glucoseLevelRecord": "hunter2secretvalue",
      glucose_unit: "mgdl",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["glucose_level_record"]).toBe("[REDACTED]");
    expect(scrubbed["blood_sugar_record"]).toBe("[REDACTED]");
    expect(scrubbed["a1c_value_record"]).toBe("[REDACTED]");
    expect(scrubbed["continuous_glucose_data"]).toBe("[REDACTED]");
    expect(scrubbed["glucoseLevelRecord"]).toBe("[REDACTED]");
    expect(scrubbed.glucose_unit).toBe("mgdl");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?glucose_level_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?glucose_level_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-glucose-level-record": "hunter2secretvalue" })["x-glucose-level-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
