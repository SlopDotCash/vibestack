import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts arrest-probation", () => {
  it("treats arrest-probation as secret", () => {
    const payload = {
      "arrest_record": "hunter2secretvalue",
      "police_record": "hunter2secretvalue",
      "probation_record": "hunter2secretvalue",
      "parole_status": "hunter2secretvalue",
      "arrestRecord": "hunter2secretvalue",
      precinct_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["arrest_record"]).toBe("[REDACTED]");
    expect(scrubbed["police_record"]).toBe("[REDACTED]");
    expect(scrubbed["probation_record"]).toBe("[REDACTED]");
    expect(scrubbed["parole_status"]).toBe("[REDACTED]");
    expect(scrubbed["arrestRecord"]).toBe("[REDACTED]");
    expect(scrubbed.precinct_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?arrest_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?arrest_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-arrest-record": "hunter2secretvalue" })["x-arrest-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
