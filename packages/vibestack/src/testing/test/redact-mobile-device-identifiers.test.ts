import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts mobile-device-identifiers", () => {
  it("treats mobile-device-identifiers as secret", () => {
    const payload = {
      "imei": "hunter2secretvalue",
      "device_imei": "hunter2secretvalue",
      "iccid": "hunter2secretvalue",
      "imsi": "hunter2secretvalue",
      device_model: "pixel",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["imei"]).toBe("[REDACTED]");
    expect(scrubbed["device_imei"]).toBe("[REDACTED]");
    expect(scrubbed["iccid"]).toBe("[REDACTED]");
    expect(scrubbed["imsi"]).toBe("[REDACTED]");
    expect(scrubbed.device_model).toBe("pixel");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?imei=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?imei=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-imei": "hunter2secretvalue" })["x-imei"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
