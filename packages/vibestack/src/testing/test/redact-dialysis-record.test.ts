import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts dialysis-record", () => {
  it("treats dialysis-record as secret", () => {
    const payload = {
      "dialysis_session_record": "hunter2secretvalue",
      "kidney_dialysis_record": "hunter2secretvalue",
      "hemodialysis_record": "hunter2secretvalue",
      "peritoneal_dialysis_record": "hunter2secretvalue",
      "dialysisSessionRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["dialysis_session_record"]).toBe("[REDACTED]");
    expect(scrubbed["kidney_dialysis_record"]).toBe("[REDACTED]");
    expect(scrubbed["hemodialysis_record"]).toBe("[REDACTED]");
    expect(scrubbed["peritoneal_dialysis_record"]).toBe("[REDACTED]");
    expect(scrubbed["dialysisSessionRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?dialysis_session_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?dialysis_session_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-dialysis-session-record": "hunter2secretvalue" })["x-dialysis-session-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
