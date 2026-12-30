import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts menstrual-cycle", () => {
  it("treats menstrual-cycle as secret", () => {
    const payload = {
      "menstrual_cycle_record": "hunter2secretvalue",
      "period_tracking_data": "hunter2secretvalue",
      "ovulation_tracking_record": "hunter2secretvalue",
      "cycle_tracking_history": "hunter2secretvalue",
      "menstrualCycleRecord": "hunter2secretvalue",
      app_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["menstrual_cycle_record"]).toBe("[REDACTED]");
    expect(scrubbed["period_tracking_data"]).toBe("[REDACTED]");
    expect(scrubbed["ovulation_tracking_record"]).toBe("[REDACTED]");
    expect(scrubbed["cycle_tracking_history"]).toBe("[REDACTED]");
    expect(scrubbed["menstrualCycleRecord"]).toBe("[REDACTED]");
    expect(scrubbed.app_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?menstrual_cycle_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?menstrual_cycle_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-menstrual-cycle-record": "hunter2secretvalue" })["x-menstrual-cycle-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
