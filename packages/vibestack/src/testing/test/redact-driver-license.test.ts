import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts driver-license", () => {
  it("treats driver-license as secret", () => {
    const payload = {
      "driver_license": "hunter2secretvalue",
      "drivers_license": "hunter2secretvalue",
      "driver_license_number": "hunter2secretvalue",
      "driving_licence": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["driver_license"]).toBe("[REDACTED]");
    expect(scrubbed["drivers_license"]).toBe("[REDACTED]");
    expect(scrubbed["driver_license_number"]).toBe("[REDACTED]");
    expect(scrubbed["driving_licence"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?driver_license=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?driver_license=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-driver-license": "hunter2secretvalue" })["x-driver-license"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
