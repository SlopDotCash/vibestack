import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts vehicle-vin", () => {
  it("treats vehicle-vin as secret", () => {
    const payload = {
      "vin": "hunter2secretvalue",
      "vehicle_vin": "hunter2secretvalue",
      "vehicle_identification_number": "hunter2secretvalue",
      vin_year: "2024",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["vin"]).toBe("[REDACTED]");
    expect(scrubbed["vehicle_vin"]).toBe("[REDACTED]");
    expect(scrubbed["vehicle_identification_number"]).toBe("[REDACTED]");
    expect(scrubbed.vin_year).toBe("2024");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?vin=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?vin=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-vin": "hunter2secretvalue" })["x-vin"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(3);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
