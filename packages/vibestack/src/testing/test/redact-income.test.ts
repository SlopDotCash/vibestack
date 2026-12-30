import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts income", () => {
  it("treats income as secret", () => {
    const payload = {
      "annual_income": "hunter2secretvalue",
      "monthly_income": "hunter2secretvalue",
      "household_income": "hunter2secretvalue",
      "gross_income": "hunter2secretvalue",
      "annualIncome": "hunter2secretvalue",
      income_currency: "USD",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["annual_income"]).toBe("[REDACTED]");
    expect(scrubbed["monthly_income"]).toBe("[REDACTED]");
    expect(scrubbed["household_income"]).toBe("[REDACTED]");
    expect(scrubbed["gross_income"]).toBe("[REDACTED]");
    expect(scrubbed["annualIncome"]).toBe("[REDACTED]");
    expect(scrubbed.income_currency).toBe("USD");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?annual_income=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?annual_income=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-annual-income": "hunter2secretvalue" })["x-annual-income"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
