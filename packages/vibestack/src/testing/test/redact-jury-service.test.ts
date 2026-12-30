import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts jury-service", () => {
  it("treats jury-service as secret", () => {
    const payload = {
      "jury_service_record": "hunter2secretvalue",
      "jury_summons_record": "hunter2secretvalue",
      "grand_jury_record": "hunter2secretvalue",
      "juror_questionnaire_record": "hunter2secretvalue",
      "juryServiceRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["jury_service_record"]).toBe("[REDACTED]");
    expect(scrubbed["jury_summons_record"]).toBe("[REDACTED]");
    expect(scrubbed["grand_jury_record"]).toBe("[REDACTED]");
    expect(scrubbed["juror_questionnaire_record"]).toBe("[REDACTED]");
    expect(scrubbed["juryServiceRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?jury_service_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?jury_service_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-jury-service-record": "hunter2secretvalue" })["x-jury-service-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
