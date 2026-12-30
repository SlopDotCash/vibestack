import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts advance-directive", () => {
  it("treats advance-directive as secret", () => {
    const payload = {
      "advance_directive_record": "hunter2secretvalue",
      "dnr_order_record": "hunter2secretvalue",
      "assisted_dying_record": "hunter2secretvalue",
      "end_of_life_directive_record": "hunter2secretvalue",
      "advanceDirectiveRecord": "hunter2secretvalue",
      hospital_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["advance_directive_record"]).toBe("[REDACTED]");
    expect(scrubbed["dnr_order_record"]).toBe("[REDACTED]");
    expect(scrubbed["assisted_dying_record"]).toBe("[REDACTED]");
    expect(scrubbed["end_of_life_directive_record"]).toBe("[REDACTED]");
    expect(scrubbed["advanceDirectiveRecord"]).toBe("[REDACTED]");
    expect(scrubbed.hospital_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?advance_directive_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?advance_directive_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-advance-directive-record": "hunter2secretvalue" })["x-advance-directive-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
