import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts heart-rate-history", () => {
  it("treats heart-rate-history as secret", () => {
    const payload = {
      "heart_rate_history": "hunter2secretvalue",
      "resting_heart_rate_record": "hunter2secretvalue",
      "hrv_measurement_record": "hunter2secretvalue",
      "ecg_recording_data": "hunter2secretvalue",
      "heartRateHistory": "hunter2secretvalue",
      wearable_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["heart_rate_history"]).toBe("[REDACTED]");
    expect(scrubbed["resting_heart_rate_record"]).toBe("[REDACTED]");
    expect(scrubbed["hrv_measurement_record"]).toBe("[REDACTED]");
    expect(scrubbed["ecg_recording_data"]).toBe("[REDACTED]");
    expect(scrubbed["heartRateHistory"]).toBe("[REDACTED]");
    expect(scrubbed.wearable_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?heart_rate_history=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?heart_rate_history=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-heart-rate-history": "hunter2secretvalue" })["x-heart-rate-history"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
