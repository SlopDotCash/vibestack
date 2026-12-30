import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts mac-address", () => {
  it("treats mac-address as secret", () => {
    const payload = {
      "mac_address": "hunter2secretvalue",
      "device_mac_address": "hunter2secretvalue",
      "wifi_mac": "hunter2secretvalue",
      "ethernet_mac_address": "hunter2secretvalue",
      "macAddress": "hunter2secretvalue",
      mac_vendor: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["mac_address"]).toBe("[REDACTED]");
    expect(scrubbed["device_mac_address"]).toBe("[REDACTED]");
    expect(scrubbed["wifi_mac"]).toBe("[REDACTED]");
    expect(scrubbed["ethernet_mac_address"]).toBe("[REDACTED]");
    expect(scrubbed["macAddress"]).toBe("[REDACTED]");
    expect(scrubbed.mac_vendor).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?mac_address=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?mac_address=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-mac-address": "hunter2secretvalue" })["x-mac-address"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
