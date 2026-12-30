import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts human-trafficking-victim", () => {
  it("treats human-trafficking-victim as secret", () => {
    const payload = {
      "human_trafficking_record": "hunter2secretvalue",
      "trafficking_victim_record": "hunter2secretvalue",
      "trafficking_case_record": "hunter2secretvalue",
      "forced_labor_record": "hunter2secretvalue",
      "humanTraffickingRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["human_trafficking_record"]).toBe("[REDACTED]");
    expect(scrubbed["trafficking_victim_record"]).toBe("[REDACTED]");
    expect(scrubbed["trafficking_case_record"]).toBe("[REDACTED]");
    expect(scrubbed["forced_labor_record"]).toBe("[REDACTED]");
    expect(scrubbed["humanTraffickingRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?human_trafficking_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?human_trafficking_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-human-trafficking-record": "hunter2secretvalue" })["x-human-trafficking-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
