import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts gift-card-voucher", () => {
  it("treats gift-card-voucher as secret", () => {
    const payload = {
      "gift_card_number": "hunter2secretvalue",
      "gift_card_code": "hunter2secretvalue",
      "voucher_code": "hunter2secretvalue",
      "redemption_code": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["gift_card_number"]).toBe("[REDACTED]");
    expect(scrubbed["gift_card_code"]).toBe("[REDACTED]");
    expect(scrubbed["voucher_code"]).toBe("[REDACTED]");
    expect(scrubbed["redemption_code"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?gift_card_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?gift_card_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-gift-card": "hunter2secretvalue" })["x-gift-card"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
