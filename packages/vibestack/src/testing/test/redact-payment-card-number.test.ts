import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts payment-card-number", () => {
  it("treats payment-card-number as secret", () => {
    const payload = {
      "card_number": "hunter2secretvalue",
      "credit_card_number": "hunter2secretvalue",
      "creditCard": "hunter2secretvalue",
      "cc_number": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["card_number"]).toBe("[REDACTED]");
    expect(scrubbed["credit_card_number"]).toBe("[REDACTED]");
    expect(scrubbed["creditCard"]).toBe("[REDACTED]");
    expect(scrubbed["cc_number"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?card_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?card_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-card-number": "hunter2secretvalue" })["x-card-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
