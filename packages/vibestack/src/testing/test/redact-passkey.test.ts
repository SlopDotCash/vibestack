import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts passkey", () => {
  it("treats passkey as secret", () => {
    const payload = {
      "passkey": "hunter2secretvalue",
      "passkeys": "hunter2secretvalue",
      "user_passkey": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["passkey"]).toBe("[REDACTED]");
    expect(scrubbed["passkeys"]).toBe("[REDACTED]");
    expect(scrubbed["user_passkey"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?passkey=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?passkey=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-passkey": "hunter2secretvalue" })["x-passkey"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(3);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
