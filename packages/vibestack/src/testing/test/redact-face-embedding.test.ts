import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts face-embedding", () => {
  it("treats face-embedding as secret", () => {
    const payload = {
      "face_embedding": "hunter2secretvalue",
      "facial_embedding": "hunter2secretvalue",
      "voiceprint": "hunter2secretvalue",
      "voice_embedding": "hunter2secretvalue",
      "faceEmbedding": "hunter2secretvalue",
      embedding_model: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["face_embedding"]).toBe("[REDACTED]");
    expect(scrubbed["facial_embedding"]).toBe("[REDACTED]");
    expect(scrubbed["voiceprint"]).toBe("[REDACTED]");
    expect(scrubbed["voice_embedding"]).toBe("[REDACTED]");
    expect(scrubbed["faceEmbedding"]).toBe("[REDACTED]");
    expect(scrubbed.embedding_model).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?face_embedding=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?face_embedding=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-face-embedding": "hunter2secretvalue" })["x-face-embedding"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
