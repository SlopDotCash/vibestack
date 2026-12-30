import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts vehicle-telematics", () => {
  it("treats vehicle-telematics as secret", () => {
    const payload = {
      "vehicle_telematics_data": "hunter2secretvalue",
      "driving_history_record": "hunter2secretvalue",
      "dashcam_recording_record": "hunter2secretvalue",
      "vehicle_trip_history": "hunter2secretvalue",
      "vehicleTelematicsData": "hunter2secretvalue",
      vehicle_make: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["vehicle_telematics_data"]).toBe("[REDACTED]");
    expect(scrubbed["driving_history_record"]).toBe("[REDACTED]");
    expect(scrubbed["dashcam_recording_record"]).toBe("[REDACTED]");
    expect(scrubbed["vehicle_trip_history"]).toBe("[REDACTED]");
    expect(scrubbed["vehicleTelematicsData"]).toBe("[REDACTED]");
    expect(scrubbed.vehicle_make).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?vehicle_telematics_data=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?vehicle_telematics_data=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-vehicle-telematics-data": "hunter2secretvalue" })["x-vehicle-telematics-data"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
