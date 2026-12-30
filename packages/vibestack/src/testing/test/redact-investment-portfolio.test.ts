import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts investment-portfolio", () => {
  it("treats investment-portfolio as secret", () => {
    const payload = {
      "investment_portfolio": "hunter2secretvalue",
      "stock_holdings": "hunter2secretvalue",
      "share_portfolio_value": "hunter2secretvalue",
      "dividend_amount": "hunter2secretvalue",
      "investmentPortfolio": "hunter2secretvalue",
      portfolio_currency: "USD",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["investment_portfolio"]).toBe("[REDACTED]");
    expect(scrubbed["stock_holdings"]).toBe("[REDACTED]");
    expect(scrubbed["share_portfolio_value"]).toBe("[REDACTED]");
    expect(scrubbed["dividend_amount"]).toBe("[REDACTED]");
    expect(scrubbed["investmentPortfolio"]).toBe("[REDACTED]");
    expect(scrubbed.portfolio_currency).toBe("USD");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?investment_portfolio=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?investment_portfolio=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-investment-portfolio": "hunter2secretvalue" })["x-investment-portfolio"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
