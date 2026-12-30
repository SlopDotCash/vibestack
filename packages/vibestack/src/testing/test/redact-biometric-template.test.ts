import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts biometric-template", () => {
  it("treats biometric-template as secret", () => {
    const payload = {
      "biometric_template": "hunter2secretvalue",
      "fingerprint_template": "hunter2secretvalue",
      "voiceprint": "hunter2secretvalue",
      "face_embedding": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["biometric_template"]).toBe("[REDACTED]");
    expect(scrubbed["fingerprint_template"]).toBe("[REDACTED]");
    expect(scrubbed["voiceprint"]).toBe("[REDACTED]");
    expect(scrubbed["face_embedding"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?biometric_template=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?biometric_template=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-biometric-template": "hunter2secretvalue" })["x-biometric-template"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
