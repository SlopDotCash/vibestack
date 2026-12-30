import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts blood-pressure", () => {
  it("treats blood-pressure as secret", () => {
    const payload = {
      "blood_pressure_record": "hunter2secretvalue",
      "systolic_pressure_value": "hunter2secretvalue",
      "diastolic_pressure_value": "hunter2secretvalue",
      "blood_pressure_history": "hunter2secretvalue",
      "bloodPressureRecord": "hunter2secretvalue",
      measurement_device: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["blood_pressure_record"]).toBe("[REDACTED]");
    expect(scrubbed["systolic_pressure_value"]).toBe("[REDACTED]");
    expect(scrubbed["diastolic_pressure_value"]).toBe("[REDACTED]");
    expect(scrubbed["blood_pressure_history"]).toBe("[REDACTED]");
    expect(scrubbed["bloodPressureRecord"]).toBe("[REDACTED]");
    expect(scrubbed.measurement_device).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?blood_pressure_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?blood_pressure_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-blood-pressure-record": "hunter2secretvalue" })["x-blood-pressure-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
