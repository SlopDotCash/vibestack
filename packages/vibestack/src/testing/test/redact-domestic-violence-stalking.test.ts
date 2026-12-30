import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts domestic-violence-stalking", () => {
  it("treats domestic-violence-stalking as secret", () => {
    const payload = {
      "domestic_violence_record": "hunter2secretvalue",
      "stalking_record": "hunter2secretvalue",
      "intimate_partner_violence_record": "hunter2secretvalue",
      "domestic_abuse_record": "hunter2secretvalue",
      "domesticViolenceRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["domestic_violence_record"]).toBe("[REDACTED]");
    expect(scrubbed["stalking_record"]).toBe("[REDACTED]");
    expect(scrubbed["intimate_partner_violence_record"]).toBe("[REDACTED]");
    expect(scrubbed["domestic_abuse_record"]).toBe("[REDACTED]");
    expect(scrubbed["domesticViolenceRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?domestic_violence_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?domestic_violence_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-domestic-violence-record": "hunter2secretvalue" })["x-domestic-violence-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
