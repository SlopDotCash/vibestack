import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts home-camera", () => {
  it("treats home-camera as secret", () => {
    const payload = {
      "home_camera_recording": "hunter2secretvalue",
      "doorbell_recording_record": "hunter2secretvalue",
      "security_camera_footage": "hunter2secretvalue",
      "indoor_camera_recording": "hunter2secretvalue",
      "homeCameraRecording": "hunter2secretvalue",
      camera_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["home_camera_recording"]).toBe("[REDACTED]");
    expect(scrubbed["doorbell_recording_record"]).toBe("[REDACTED]");
    expect(scrubbed["security_camera_footage"]).toBe("[REDACTED]");
    expect(scrubbed["indoor_camera_recording"]).toBe("[REDACTED]");
    expect(scrubbed["homeCameraRecording"]).toBe("[REDACTED]");
    expect(scrubbed.camera_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?home_camera_recording=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?home_camera_recording=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-home-camera-recording": "hunter2secretvalue" })["x-home-camera-recording"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
