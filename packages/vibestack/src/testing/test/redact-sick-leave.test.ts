import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts sick-leave", () => {
  it("treats sick-leave as secret", () => {
    const payload = {
      "sick_leave_record": "hunter2secretvalue",
      "leave_balance": "hunter2secretvalue",
      "pto_balance": "hunter2secretvalue",
      "absence_record": "hunter2secretvalue",
      "sickLeaveRecord": "hunter2secretvalue",
      leave_type: "annual",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["sick_leave_record"]).toBe("[REDACTED]");
    expect(scrubbed["leave_balance"]).toBe("[REDACTED]");
    expect(scrubbed["pto_balance"]).toBe("[REDACTED]");
    expect(scrubbed["absence_record"]).toBe("[REDACTED]");
    expect(scrubbed["sickLeaveRecord"]).toBe("[REDACTED]");
    expect(scrubbed.leave_type).toBe("annual");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?sick_leave_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?sick_leave_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-sick-leave-record": "hunter2secretvalue" })["x-sick-leave-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
