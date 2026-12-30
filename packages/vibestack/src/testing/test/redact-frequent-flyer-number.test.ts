import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts frequent-flyer-number", () => {
  it("treats frequent-flyer-number as secret", () => {
    const payload = {
      "frequent_flyer_number": "hunter2secretvalue",
      "frequent_flyer_id": "hunter2secretvalue",
      "loyalty_account_number": "hunter2secretvalue",
      "loyalty_member_number": "hunter2secretvalue",
      "frequentFlyerNumber": "hunter2secretvalue",
      loyalty_tier: "gold",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["frequent_flyer_number"]).toBe("[REDACTED]");
    expect(scrubbed["frequent_flyer_id"]).toBe("[REDACTED]");
    expect(scrubbed["loyalty_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["loyalty_member_number"]).toBe("[REDACTED]");
    expect(scrubbed["frequentFlyerNumber"]).toBe("[REDACTED]");
    expect(scrubbed.loyalty_tier).toBe("gold");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?frequent_flyer_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?frequent_flyer_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-frequent-flyer-number": "hunter2secretvalue" })["x-frequent-flyer-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
