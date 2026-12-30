import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts union-membership", () => {
  it("treats union-membership as secret", () => {
    const payload = {
      "union_membership": "hunter2secretvalue",
      "union_member_id": "hunter2secretvalue",
      "trade_union_membership": "hunter2secretvalue",
      "union_dues_amount": "hunter2secretvalue",
      "unionMembership": "hunter2secretvalue",
      union_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["union_membership"]).toBe("[REDACTED]");
    expect(scrubbed["union_member_id"]).toBe("[REDACTED]");
    expect(scrubbed["trade_union_membership"]).toBe("[REDACTED]");
    expect(scrubbed["union_dues_amount"]).toBe("[REDACTED]");
    expect(scrubbed["unionMembership"]).toBe("[REDACTED]");
    expect(scrubbed.union_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?union_membership=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?union_membership=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-union-membership": "hunter2secretvalue" })["x-union-membership"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
