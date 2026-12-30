import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts ip-address", () => {
  it("treats ip-address as secret", () => {
    const payload = {
      "ip_address": "hunter2secretvalue",
      "user_ip_address": "hunter2secretvalue",
      "client_ip": "hunter2secretvalue",
      "ipv4_address": "hunter2secretvalue",
      "ipAddress": "hunter2secretvalue",
      ip_version: "4",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["ip_address"]).toBe("[REDACTED]");
    expect(scrubbed["user_ip_address"]).toBe("[REDACTED]");
    expect(scrubbed["client_ip"]).toBe("[REDACTED]");
    expect(scrubbed["ipv4_address"]).toBe("[REDACTED]");
    expect(scrubbed["ipAddress"]).toBe("[REDACTED]");
    expect(scrubbed.ip_version).toBe("4");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?ip_address=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?ip_address=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-ip-address": "hunter2secretvalue" })["x-ip-address"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
