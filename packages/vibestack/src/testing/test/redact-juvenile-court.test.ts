import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts juvenile-court", () => {
  it("treats juvenile-court as secret", () => {
    const payload = {
      "juvenile_court_record": "hunter2secretvalue",
      "juvenile_detention_record": "hunter2secretvalue",
      "minor_offense_record": "hunter2secretvalue",
      "youth_probation_record": "hunter2secretvalue",
      "juvenileCourtRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["juvenile_court_record"]).toBe("[REDACTED]");
    expect(scrubbed["juvenile_detention_record"]).toBe("[REDACTED]");
    expect(scrubbed["minor_offense_record"]).toBe("[REDACTED]");
    expect(scrubbed["youth_probation_record"]).toBe("[REDACTED]");
    expect(scrubbed["juvenileCourtRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?juvenile_court_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?juvenile_court_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-juvenile-court-record": "hunter2secretvalue" })["x-juvenile-court-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
