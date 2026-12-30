import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts refugee-resettlement", () => {
  it("treats refugee-resettlement as secret", () => {
    const payload = {
      "refugee_resettlement_record": "hunter2secretvalue",
      "refugee_status_record": "hunter2secretvalue",
      "resettlement_case_record": "hunter2secretvalue",
      "displaced_person_record": "hunter2secretvalue",
      "refugeeResettlementRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["refugee_resettlement_record"]).toBe("[REDACTED]");
    expect(scrubbed["refugee_status_record"]).toBe("[REDACTED]");
    expect(scrubbed["resettlement_case_record"]).toBe("[REDACTED]");
    expect(scrubbed["displaced_person_record"]).toBe("[REDACTED]");
    expect(scrubbed["refugeeResettlementRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?refugee_resettlement_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?refugee_resettlement_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-refugee-resettlement-record": "hunter2secretvalue" })["x-refugee-resettlement-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
