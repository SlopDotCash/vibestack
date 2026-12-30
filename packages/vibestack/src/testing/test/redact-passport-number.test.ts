import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts passport-number", () => {
  it("treats passport-number as secret", () => {
    const payload = {
      "passport_number": "hunter2secretvalue",
      "passport_no": "hunter2secretvalue",
      "passportNumber": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["passport_number"]).toBe("[REDACTED]");
    expect(scrubbed["passport_no"]).toBe("[REDACTED]");
    expect(scrubbed["passportNumber"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?passport_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?passport_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-passport-number": "hunter2secretvalue" })["x-passport-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(3);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
