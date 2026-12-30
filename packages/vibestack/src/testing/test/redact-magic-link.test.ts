import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts magic-link", () => {
  it("treats magic-link as secret", () => {
    const payload = {
      "magic_link": "hunter2secretvalue",
      "magicLink": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["magic_link"]).toBe("[REDACTED]");
    expect(scrubbed["magicLink"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?magic_link=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?magic_link=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-magic-link": "hunter2secretvalue" })["x-magic-link"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(2);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
