import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts background-check", () => {
  it("treats background-check as secret", () => {
    const payload = {
      "background_check_record": "hunter2secretvalue",
      "reference_check_record": "hunter2secretvalue",
      "employment_verification_record": "hunter2secretvalue",
      "tenant_background_record": "hunter2secretvalue",
      "backgroundCheckRecord": "hunter2secretvalue",
      vendor_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["background_check_record"]).toBe("[REDACTED]");
    expect(scrubbed["reference_check_record"]).toBe("[REDACTED]");
    expect(scrubbed["employment_verification_record"]).toBe("[REDACTED]");
    expect(scrubbed["tenant_background_record"]).toBe("[REDACTED]");
    expect(scrubbed["backgroundCheckRecord"]).toBe("[REDACTED]");
    expect(scrubbed.vendor_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?background_check_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?background_check_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-background-check-record": "hunter2secretvalue" })["x-background-check-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
