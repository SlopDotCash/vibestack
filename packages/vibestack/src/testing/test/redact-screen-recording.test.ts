import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts screen-recording", () => {
  it("treats screen-recording as secret", () => {
    const payload = {
      "screen_recording_record": "hunter2secretvalue",
      "typing_history_data": "hunter2secretvalue",
      "clipboard_history_data": "hunter2secretvalue",
      "screen_capture_history": "hunter2secretvalue",
      "screenRecordingRecord": "hunter2secretvalue",
      app_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["screen_recording_record"]).toBe("[REDACTED]");
    expect(scrubbed["typing_history_data"]).toBe("[REDACTED]");
    expect(scrubbed["clipboard_history_data"]).toBe("[REDACTED]");
    expect(scrubbed["screen_capture_history"]).toBe("[REDACTED]");
    expect(scrubbed["screenRecordingRecord"]).toBe("[REDACTED]");
    expect(scrubbed.app_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?screen_recording_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?screen_recording_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-screen-recording-record": "hunter2secretvalue" })["x-screen-recording-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
