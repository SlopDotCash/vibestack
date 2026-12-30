import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts workplace-harassment-complaint", () => {
  it("treats workplace-harassment-complaint as secret", () => {
    const payload = {
      "workplace_harassment_record": "hunter2secretvalue",
      "harassment_complaint_record": "hunter2secretvalue",
      "sexual_harassment_record": "hunter2secretvalue",
      "hostile_workplace_record": "hunter2secretvalue",
      "workplaceHarassmentRecord": "hunter2secretvalue",
      company_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["workplace_harassment_record"]).toBe("[REDACTED]");
    expect(scrubbed["harassment_complaint_record"]).toBe("[REDACTED]");
    expect(scrubbed["sexual_harassment_record"]).toBe("[REDACTED]");
    expect(scrubbed["hostile_workplace_record"]).toBe("[REDACTED]");
    expect(scrubbed["workplaceHarassmentRecord"]).toBe("[REDACTED]");
    expect(scrubbed.company_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?workplace_harassment_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?workplace_harassment_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-workplace-harassment-record": "hunter2secretvalue" })["x-workplace-harassment-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
