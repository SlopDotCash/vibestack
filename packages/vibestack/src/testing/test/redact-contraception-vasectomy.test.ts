import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts contraception-vasectomy", () => {
  it("treats contraception-vasectomy as secret", () => {
    const payload = {
      "contraception_record": "hunter2secretvalue",
      "vasectomy_record": "hunter2secretvalue",
      "tubal_ligation_record": "hunter2secretvalue",
      "birth_control_record": "hunter2secretvalue",
      "contraceptionRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["contraception_record"]).toBe("[REDACTED]");
    expect(scrubbed["vasectomy_record"]).toBe("[REDACTED]");
    expect(scrubbed["tubal_ligation_record"]).toBe("[REDACTED]");
    expect(scrubbed["birth_control_record"]).toBe("[REDACTED]");
    expect(scrubbed["contraceptionRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?contraception_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?contraception_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-contraception-record": "hunter2secretvalue" })["x-contraception-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
