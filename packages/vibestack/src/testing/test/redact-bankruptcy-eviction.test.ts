import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts bankruptcy-eviction", () => {
  it("treats bankruptcy-eviction as secret", () => {
    const payload = {
      "bankruptcy_record": "hunter2secretvalue",
      "bankruptcy_case_number": "hunter2secretvalue",
      "eviction_record": "hunter2secretvalue",
      "eviction_history": "hunter2secretvalue",
      "bankruptcyRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["bankruptcy_record"]).toBe("[REDACTED]");
    expect(scrubbed["bankruptcy_case_number"]).toBe("[REDACTED]");
    expect(scrubbed["eviction_record"]).toBe("[REDACTED]");
    expect(scrubbed["eviction_history"]).toBe("[REDACTED]");
    expect(scrubbed["bankruptcyRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?bankruptcy_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?bankruptcy_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-bankruptcy-record": "hunter2secretvalue" })["x-bankruptcy-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
