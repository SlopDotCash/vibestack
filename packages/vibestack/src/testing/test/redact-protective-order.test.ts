import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts protective-order", () => {
  it("treats protective-order as secret", () => {
    const payload = {
      "protective_order_record": "hunter2secretvalue",
      "restraining_order_record": "hunter2secretvalue",
      "stalking_report_record": "hunter2secretvalue",
      "domestic_violence_report_record": "hunter2secretvalue",
      "protectiveOrderRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["protective_order_record"]).toBe("[REDACTED]");
    expect(scrubbed["restraining_order_record"]).toBe("[REDACTED]");
    expect(scrubbed["stalking_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["domestic_violence_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["protectiveOrderRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?protective_order_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?protective_order_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-protective-order-record": "hunter2secretvalue" })["x-protective-order-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
