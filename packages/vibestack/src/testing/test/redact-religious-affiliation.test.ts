import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts religious-affiliation", () => {
  it("treats religious-affiliation as secret", () => {
    const payload = {
      "religious_affiliation_record": "hunter2secretvalue",
      "church_membership_record": "hunter2secretvalue",
      "tithing_record": "hunter2secretvalue",
      "prayer_request_record": "hunter2secretvalue",
      "religiousAffiliationRecord": "hunter2secretvalue",
      congregation_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["religious_affiliation_record"]).toBe("[REDACTED]");
    expect(scrubbed["church_membership_record"]).toBe("[REDACTED]");
    expect(scrubbed["tithing_record"]).toBe("[REDACTED]");
    expect(scrubbed["prayer_request_record"]).toBe("[REDACTED]");
    expect(scrubbed["religiousAffiliationRecord"]).toBe("[REDACTED]");
    expect(scrubbed.congregation_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?religious_affiliation_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?religious_affiliation_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-religious-affiliation-record": "hunter2secretvalue" })["x-religious-affiliation-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
