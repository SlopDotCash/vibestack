import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts pacemaker-device", () => {
  it("treats pacemaker-device as secret", () => {
    const payload = {
      "pacemaker_implant_record": "hunter2secretvalue",
      "defibrillator_implant_record": "hunter2secretvalue",
      "cardiac_device_record": "hunter2secretvalue",
      "neurostimulator_record": "hunter2secretvalue",
      "pacemakerImplantRecord": "hunter2secretvalue",
      hospital_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["pacemaker_implant_record"]).toBe("[REDACTED]");
    expect(scrubbed["defibrillator_implant_record"]).toBe("[REDACTED]");
    expect(scrubbed["cardiac_device_record"]).toBe("[REDACTED]");
    expect(scrubbed["neurostimulator_record"]).toBe("[REDACTED]");
    expect(scrubbed["pacemakerImplantRecord"]).toBe("[REDACTED]");
    expect(scrubbed.hospital_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?pacemaker_implant_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?pacemaker_implant_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-pacemaker-implant-record": "hunter2secretvalue" })["x-pacemaker-implant-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
