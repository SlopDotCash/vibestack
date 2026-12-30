import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts voter-id", () => {
  it("treats voter-id as secret", () => {
    const payload = {
      "voter_id": "hunter2secretvalue",
      "voter_registration_number": "hunter2secretvalue",
      "voter_registration_id": "hunter2secretvalue",
      "voterId": "hunter2secretvalue",
      voter_status: "active",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["voter_id"]).toBe("[REDACTED]");
    expect(scrubbed["voter_registration_number"]).toBe("[REDACTED]");
    expect(scrubbed["voter_registration_id"]).toBe("[REDACTED]");
    expect(scrubbed["voterId"]).toBe("[REDACTED]");
    expect(scrubbed.voter_status).toBe("active");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?voter_id=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?voter_id=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-voter-id": "hunter2secretvalue" })["x-voter-id"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
