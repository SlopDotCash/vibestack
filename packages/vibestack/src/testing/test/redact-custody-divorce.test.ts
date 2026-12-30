import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts custody-divorce", () => {
  it("treats custody-divorce as secret", () => {
    const payload = {
      "custody_record": "hunter2secretvalue",
      "child_support_amount": "hunter2secretvalue",
      "alimony_amount": "hunter2secretvalue",
      "divorce_record": "hunter2secretvalue",
      "custodyRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["custody_record"]).toBe("[REDACTED]");
    expect(scrubbed["child_support_amount"]).toBe("[REDACTED]");
    expect(scrubbed["alimony_amount"]).toBe("[REDACTED]");
    expect(scrubbed["divorce_record"]).toBe("[REDACTED]");
    expect(scrubbed["custodyRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?custody_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?custody_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-custody-record": "hunter2secretvalue" })["x-custody-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
