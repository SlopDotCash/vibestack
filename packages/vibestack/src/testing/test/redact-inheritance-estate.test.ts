import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts inheritance-estate", () => {
  it("treats inheritance-estate as secret", () => {
    const payload = {
      "inheritance_amount": "hunter2secretvalue",
      "estate_value": "hunter2secretvalue",
      "trust_fund_balance": "hunter2secretvalue",
      "will_contents": "hunter2secretvalue",
      "inheritanceAmount": "hunter2secretvalue",
      executor_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["inheritance_amount"]).toBe("[REDACTED]");
    expect(scrubbed["estate_value"]).toBe("[REDACTED]");
    expect(scrubbed["trust_fund_balance"]).toBe("[REDACTED]");
    expect(scrubbed["will_contents"]).toBe("[REDACTED]");
    expect(scrubbed["inheritanceAmount"]).toBe("[REDACTED]");
    expect(scrubbed.executor_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?inheritance_amount=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?inheritance_amount=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-inheritance-amount": "hunter2secretvalue" })["x-inheritance-amount"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
