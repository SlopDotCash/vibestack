import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts credit-score", () => {
  it("treats credit-score as secret", () => {
    const payload = {
      "credit_score": "hunter2secretvalue",
      "fico_score": "hunter2secretvalue",
      "credit_score_value": "hunter2secretvalue",
      "creditScore": "hunter2secretvalue",
      credit_bureau: "experian",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["credit_score"]).toBe("[REDACTED]");
    expect(scrubbed["fico_score"]).toBe("[REDACTED]");
    expect(scrubbed["credit_score_value"]).toBe("[REDACTED]");
    expect(scrubbed["creditScore"]).toBe("[REDACTED]");
    expect(scrubbed.credit_bureau).toBe("experian");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?credit_score=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?credit_score=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-credit-score": "hunter2secretvalue" })["x-credit-score"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
