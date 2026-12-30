import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts csrf-xsrf", () => {
  it("treats csrf-xsrf as secret", () => {
    const payload = {
      "csrf": "hunter2secretvalue",
      "xsrf": "hunter2secretvalue",
      "user_csrf": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["csrf"]).toBe("[REDACTED]");
    expect(scrubbed["xsrf"]).toBe("[REDACTED]");
    expect(scrubbed["user_csrf"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?csrf=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?csrf=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-csrf": "hunter2secretvalue" })["x-csrf"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(3);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
