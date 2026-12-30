import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts criminal-expungement", () => {
  it("treats criminal-expungement as secret", () => {
    const payload = {
      "expungement_record": "hunter2secretvalue",
      "record_sealing_record": "hunter2secretvalue",
      "sealed_court_record": "hunter2secretvalue",
      "expunged_conviction_record": "hunter2secretvalue",
      "expungementRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["expungement_record"]).toBe("[REDACTED]");
    expect(scrubbed["record_sealing_record"]).toBe("[REDACTED]");
    expect(scrubbed["sealed_court_record"]).toBe("[REDACTED]");
    expect(scrubbed["expunged_conviction_record"]).toBe("[REDACTED]");
    expect(scrubbed["expungementRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?expungement_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?expungement_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-expungement-record": "hunter2secretvalue" })["x-expungement-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
