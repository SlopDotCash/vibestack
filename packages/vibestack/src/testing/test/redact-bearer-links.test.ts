import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts bearer-links", () => {
  it("treats bearer-links as secret", () => {
    const payload = {
      "reset_link": "hunter2secretvalue",
      "login_link": "hunter2secretvalue",
      "activation_link": "hunter2secretvalue",
      "invite_link": "hunter2secretvalue",
      "sign_in_link": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["reset_link"]).toBe("[REDACTED]");
    expect(scrubbed["login_link"]).toBe("[REDACTED]");
    expect(scrubbed["activation_link"]).toBe("[REDACTED]");
    expect(scrubbed["invite_link"]).toBe("[REDACTED]");
    expect(scrubbed["sign_in_link"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?reset_link=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?reset_link=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-reset-link": "hunter2secretvalue" })["x-reset-link"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
