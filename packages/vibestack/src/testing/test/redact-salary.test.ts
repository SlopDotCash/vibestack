import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts salary", () => {
  it("treats salary as secret", () => {
    const payload = {
      "salary": "hunter2secretvalue",
      "annual_salary": "hunter2secretvalue",
      "monthly_salary": "hunter2secretvalue",
      "salary_amount": "hunter2secretvalue",
      salary_currency: "USD",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["salary"]).toBe("[REDACTED]");
    expect(scrubbed["annual_salary"]).toBe("[REDACTED]");
    expect(scrubbed["monthly_salary"]).toBe("[REDACTED]");
    expect(scrubbed["salary_amount"]).toBe("[REDACTED]");
    expect(scrubbed.salary_currency).toBe("USD");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?salary=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?salary=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-salary": "hunter2secretvalue" })["x-salary"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
