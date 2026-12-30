import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts dating-profile", () => {
  it("treats dating-profile as secret", () => {
    const payload = {
      "dating_profile_record": "hunter2secretvalue",
      "dating_match_history": "hunter2secretvalue",
      "romantic_partner_record": "hunter2secretvalue",
      "relationship_status_record": "hunter2secretvalue",
      "datingProfileRecord": "hunter2secretvalue",
      app_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["dating_profile_record"]).toBe("[REDACTED]");
    expect(scrubbed["dating_match_history"]).toBe("[REDACTED]");
    expect(scrubbed["romantic_partner_record"]).toBe("[REDACTED]");
    expect(scrubbed["relationship_status_record"]).toBe("[REDACTED]");
    expect(scrubbed["datingProfileRecord"]).toBe("[REDACTED]");
    expect(scrubbed.app_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?dating_profile_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?dating_profile_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-dating-profile-record": "hunter2secretvalue" })["x-dating-profile-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
