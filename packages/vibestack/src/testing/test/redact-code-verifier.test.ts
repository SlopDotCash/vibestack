import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts code-verifier", () => {
  it("treats code-verifier as secret", () => {
    const payload = {
      "code_verifier": "hunter2secretvalue",
      "codeVerifier": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["code_verifier"]).toBe("[REDACTED]");
    expect(scrubbed["codeVerifier"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?code_verifier=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?code_verifier=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-code-verifier": "hunter2secretvalue" })["x-code-verifier"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(2);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
