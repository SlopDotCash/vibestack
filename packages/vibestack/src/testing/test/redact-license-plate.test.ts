import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts license-plate", () => {
  it("treats license-plate as secret", () => {
    const payload = {
      "license_plate": "hunter2secretvalue",
      "license_plate_number": "hunter2secretvalue",
      "plate_number": "hunter2secretvalue",
      "vehicle_plate": "hunter2secretvalue",
      "licensePlate": "hunter2secretvalue",
      plate_color: "white",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["license_plate"]).toBe("[REDACTED]");
    expect(scrubbed["license_plate_number"]).toBe("[REDACTED]");
    expect(scrubbed["plate_number"]).toBe("[REDACTED]");
    expect(scrubbed["vehicle_plate"]).toBe("[REDACTED]");
    expect(scrubbed["licensePlate"]).toBe("[REDACTED]");
    expect(scrubbed.plate_color).toBe("white");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?license_plate=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?license_plate=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-license-plate": "hunter2secretvalue" })["x-license-plate"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
