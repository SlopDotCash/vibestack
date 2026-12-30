import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts voice-recording", () => {
  it("treats voice-recording as secret", () => {
    const payload = {
      "voice_recording_record": "hunter2secretvalue",
      "audio_recording_transcript": "hunter2secretvalue",
      "call_recording_transcript": "hunter2secretvalue",
      "meeting_recording_transcript": "hunter2secretvalue",
      "voiceRecordingRecord": "hunter2secretvalue",
      meeting_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["voice_recording_record"]).toBe("[REDACTED]");
    expect(scrubbed["audio_recording_transcript"]).toBe("[REDACTED]");
    expect(scrubbed["call_recording_transcript"]).toBe("[REDACTED]");
    expect(scrubbed["meeting_recording_transcript"]).toBe("[REDACTED]");
    expect(scrubbed["voiceRecordingRecord"]).toBe("[REDACTED]");
    expect(scrubbed.meeting_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?voice_recording_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?voice_recording_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-voice-recording-record": "hunter2secretvalue" })["x-voice-recording-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
