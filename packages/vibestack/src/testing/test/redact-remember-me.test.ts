import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts remember-me", () => {
  it("treats remember-me as secret", () => {
    const payload = {
      "remember_me": "hunter2secretvalue",
      "rememberMe": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["remember_me"]).toBe("[REDACTED]");
    expect(scrubbed["rememberMe"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?remember_me=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?remember_me=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-remember-me": "hunter2secretvalue" })["x-remember-me"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(2);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
