import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts cvv-cvc", () => {
  it("treats cvv-cvc as secret", () => {
    const payload = {
      "cvv": "hunter2secretvalue",
      "cvc": "hunter2secretvalue",
      "card_cvv": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["cvv"]).toBe("[REDACTED]");
    expect(scrubbed["cvc"]).toBe("[REDACTED]");
    expect(scrubbed["card_cvv"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?cvv=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?cvv=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-cvv": "hunter2secretvalue" })["x-cvv"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(3);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
