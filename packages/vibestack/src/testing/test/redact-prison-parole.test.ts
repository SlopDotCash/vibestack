import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts prison-parole", () => {
  it("treats prison-parole as secret", () => {
    const payload = {
      "prison_inmate_record": "hunter2secretvalue",
      "parole_hearing_record": "hunter2secretvalue",
      "incarceration_record": "hunter2secretvalue",
      "parole_supervision_record": "hunter2secretvalue",
      "prisonInmateRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["prison_inmate_record"]).toBe("[REDACTED]");
    expect(scrubbed["parole_hearing_record"]).toBe("[REDACTED]");
    expect(scrubbed["incarceration_record"]).toBe("[REDACTED]");
    expect(scrubbed["parole_supervision_record"]).toBe("[REDACTED]");
    expect(scrubbed["prisonInmateRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?prison_inmate_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?prison_inmate_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-prison-inmate-record": "hunter2secretvalue" })["x-prison-inmate-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
