import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts insider-trading", () => {
  it("treats insider-trading as secret", () => {
    const payload = {
      "insider_trading_record": "hunter2secretvalue",
      "insider_trade_report_record": "hunter2secretvalue",
      "stock_trade_preclearance_record": "hunter2secretvalue",
      "material_nonpublic_information_record": "hunter2secretvalue",
      "insiderTradingRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["insider_trading_record"]).toBe("[REDACTED]");
    expect(scrubbed["insider_trade_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["stock_trade_preclearance_record"]).toBe("[REDACTED]");
    expect(scrubbed["material_nonpublic_information_record"]).toBe("[REDACTED]");
    expect(scrubbed["insiderTradingRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?insider_trading_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?insider_trading_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-insider-trading-record": "hunter2secretvalue" })["x-insider-trading-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
