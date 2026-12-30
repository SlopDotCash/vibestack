import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts criminal-record", () => {
  it("treats criminal-record as secret", () => {
    const payload = {
      "criminal_record": "hunter2secretvalue",
      "arrest_record": "hunter2secretvalue",
      "conviction_record": "hunter2secretvalue",
      "police_record": "hunter2secretvalue",
      "criminalRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["criminal_record"]).toBe("[REDACTED]");
    expect(scrubbed["arrest_record"]).toBe("[REDACTED]");
    expect(scrubbed["conviction_record"]).toBe("[REDACTED]");
    expect(scrubbed["police_record"]).toBe("[REDACTED]");
    expect(scrubbed["criminalRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?criminal_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?criminal_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-criminal-record": "hunter2secretvalue" })["x-criminal-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
