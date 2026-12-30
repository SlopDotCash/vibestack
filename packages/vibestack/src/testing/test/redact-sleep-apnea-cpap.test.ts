import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts sleep-apnea-cpap", () => {
  it("treats sleep-apnea-cpap as secret", () => {
    const payload = {
      "sleep_apnea_record": "hunter2secretvalue",
      "cpap_therapy_record": "hunter2secretvalue",
      "polysomnography_record": "hunter2secretvalue",
      "narcolepsy_record": "hunter2secretvalue",
      "sleepApneaRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["sleep_apnea_record"]).toBe("[REDACTED]");
    expect(scrubbed["cpap_therapy_record"]).toBe("[REDACTED]");
    expect(scrubbed["polysomnography_record"]).toBe("[REDACTED]");
    expect(scrubbed["narcolepsy_record"]).toBe("[REDACTED]");
    expect(scrubbed["sleepApneaRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?sleep_apnea_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?sleep_apnea_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-sleep-apnea-record": "hunter2secretvalue" })["x-sleep-apnea-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
