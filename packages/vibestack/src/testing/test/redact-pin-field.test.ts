import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts pin-field", () => {
  it("treats pin-field as secret", () => {
    const payload = {
      "pin": "hunter2secretvalue",
      "userPin": "hunter2secretvalue",
      "user_pin": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["pin"]).toBe("[REDACTED]");
    expect(scrubbed["userPin"]).toBe("[REDACTED]");
    expect(scrubbed["user_pin"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?pin=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?pin=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-pin": "hunter2secretvalue" })["x-pin"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(3);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
