import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts deportation-removal-order", () => {
  it("treats deportation-removal-order as secret", () => {
    const payload = {
      "deportation_record": "hunter2secretvalue",
      "removal_order_record": "hunter2secretvalue",
      "deportation_hearing_record": "hunter2secretvalue",
      "voluntary_departure_record": "hunter2secretvalue",
      "deportationRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["deportation_record"]).toBe("[REDACTED]");
    expect(scrubbed["removal_order_record"]).toBe("[REDACTED]");
    expect(scrubbed["deportation_hearing_record"]).toBe("[REDACTED]");
    expect(scrubbed["voluntary_departure_record"]).toBe("[REDACTED]");
    expect(scrubbed["deportationRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?deportation_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?deportation_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-deportation-record": "hunter2secretvalue" })["x-deportation-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
