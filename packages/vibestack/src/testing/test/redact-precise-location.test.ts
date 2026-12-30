import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts precise-location", () => {
  it("treats precise-location as secret", () => {
    const payload = {
      "gps_coordinates": "hunter2secretvalue",
      "precise_location": "hunter2secretvalue",
      "gps_latitude": "hunter2secretvalue",
      "gps_longitude": "hunter2secretvalue",
      "gpsCoordinates": "hunter2secretvalue",
      location_name: "jakarta",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["gps_coordinates"]).toBe("[REDACTED]");
    expect(scrubbed["precise_location"]).toBe("[REDACTED]");
    expect(scrubbed["gps_latitude"]).toBe("[REDACTED]");
    expect(scrubbed["gps_longitude"]).toBe("[REDACTED]");
    expect(scrubbed["gpsCoordinates"]).toBe("[REDACTED]");
    expect(scrubbed.location_name).toBe("jakarta");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?gps_coordinates=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?gps_coordinates=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-gps-coordinates": "hunter2secretvalue" })["x-gps-coordinates"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
