import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts funeral-arrangement", () => {
  it("treats funeral-arrangement as secret", () => {
    const payload = {
      "funeral_arrangement_record": "hunter2secretvalue",
      "burial_record": "hunter2secretvalue",
      "cremation_record": "hunter2secretvalue",
      "obituary_draft_record": "hunter2secretvalue",
      "funeralArrangementRecord": "hunter2secretvalue",
      cemetery_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["funeral_arrangement_record"]).toBe("[REDACTED]");
    expect(scrubbed["burial_record"]).toBe("[REDACTED]");
    expect(scrubbed["cremation_record"]).toBe("[REDACTED]");
    expect(scrubbed["obituary_draft_record"]).toBe("[REDACTED]");
    expect(scrubbed["funeralArrangementRecord"]).toBe("[REDACTED]");
    expect(scrubbed.cemetery_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?funeral_arrangement_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?funeral_arrangement_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-funeral-arrangement-record": "hunter2secretvalue" })["x-funeral-arrangement-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
