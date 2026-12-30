import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts sleep-tracking", () => {
  it("treats sleep-tracking as secret", () => {
    const payload = {
      "sleep_tracking_data": "hunter2secretvalue",
      "sleep_stage_history": "hunter2secretvalue",
      "sleep_duration_record": "hunter2secretvalue",
      "rem_sleep_record": "hunter2secretvalue",
      "sleepTrackingData": "hunter2secretvalue",
      sleep_device_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["sleep_tracking_data"]).toBe("[REDACTED]");
    expect(scrubbed["sleep_stage_history"]).toBe("[REDACTED]");
    expect(scrubbed["sleep_duration_record"]).toBe("[REDACTED]");
    expect(scrubbed["rem_sleep_record"]).toBe("[REDACTED]");
    expect(scrubbed["sleepTrackingData"]).toBe("[REDACTED]");
    expect(scrubbed.sleep_device_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?sleep_tracking_data=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?sleep_tracking_data=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-sleep-tracking-data": "hunter2secretvalue" })["x-sleep-tracking-data"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
