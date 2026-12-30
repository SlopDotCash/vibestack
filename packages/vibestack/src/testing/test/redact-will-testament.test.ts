import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts will-testament", () => {
  it("treats will-testament as secret", () => {
    const payload = {
      "last_will_record": "hunter2secretvalue",
      "testament_record": "hunter2secretvalue",
      "living_will_record": "hunter2secretvalue",
      "power_of_attorney_record": "hunter2secretvalue",
      "lastWillRecord": "hunter2secretvalue",
      law_firm_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["last_will_record"]).toBe("[REDACTED]");
    expect(scrubbed["testament_record"]).toBe("[REDACTED]");
    expect(scrubbed["living_will_record"]).toBe("[REDACTED]");
    expect(scrubbed["power_of_attorney_record"]).toBe("[REDACTED]");
    expect(scrubbed["lastWillRecord"]).toBe("[REDACTED]");
    expect(scrubbed.law_firm_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?last_will_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?last_will_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-last-will-record": "hunter2secretvalue" })["x-last-will-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
