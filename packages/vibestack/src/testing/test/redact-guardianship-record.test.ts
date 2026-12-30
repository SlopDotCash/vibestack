import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts guardianship-record", () => {
  it("treats guardianship-record as secret", () => {
    const payload = {
      "guardianship_record": "hunter2secretvalue",
      "conservatorship_record": "hunter2secretvalue",
      "power_of_attorney_record": "hunter2secretvalue",
      "healthcare_proxy_record": "hunter2secretvalue",
      "guardianshipRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["guardianship_record"]).toBe("[REDACTED]");
    expect(scrubbed["conservatorship_record"]).toBe("[REDACTED]");
    expect(scrubbed["power_of_attorney_record"]).toBe("[REDACTED]");
    expect(scrubbed["healthcare_proxy_record"]).toBe("[REDACTED]");
    expect(scrubbed["guardianshipRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?guardianship_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?guardianship_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-guardianship-record": "hunter2secretvalue" })["x-guardianship-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
