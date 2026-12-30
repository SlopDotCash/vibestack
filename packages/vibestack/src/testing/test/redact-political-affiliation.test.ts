import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts political-affiliation", () => {
  it("treats political-affiliation as secret", () => {
    const payload = {
      "political_affiliation_record": "hunter2secretvalue",
      "party_membership_record": "hunter2secretvalue",
      "voting_history_record": "hunter2secretvalue",
      "political_leaning_record": "hunter2secretvalue",
      "politicalAffiliationRecord": "hunter2secretvalue",
      precinct_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["political_affiliation_record"]).toBe("[REDACTED]");
    expect(scrubbed["party_membership_record"]).toBe("[REDACTED]");
    expect(scrubbed["voting_history_record"]).toBe("[REDACTED]");
    expect(scrubbed["political_leaning_record"]).toBe("[REDACTED]");
    expect(scrubbed["politicalAffiliationRecord"]).toBe("[REDACTED]");
    expect(scrubbed.precinct_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?political_affiliation_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?political_affiliation_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-political-affiliation-record": "hunter2secretvalue" })["x-political-affiliation-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
