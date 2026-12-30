import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts device-serial", () => {
  it("treats device-serial as secret", () => {
    const payload = {
      "device_serial_number": "hunter2secretvalue",
      "hardware_serial_number": "hunter2secretvalue",
      "product_serial_number": "hunter2secretvalue",
      "serial_number": "hunter2secretvalue",
      "deviceSerialNumber": "hunter2secretvalue",
      device_model: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["device_serial_number"]).toBe("[REDACTED]");
    expect(scrubbed["hardware_serial_number"]).toBe("[REDACTED]");
    expect(scrubbed["product_serial_number"]).toBe("[REDACTED]");
    expect(scrubbed["serial_number"]).toBe("[REDACTED]");
    expect(scrubbed["deviceSerialNumber"]).toBe("[REDACTED]");
    expect(scrubbed.device_model).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?device_serial_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?device_serial_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-device-serial-number": "hunter2secretvalue" })["x-device-serial-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
