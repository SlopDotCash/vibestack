import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts bail-bond", () => {
  it("treats bail-bond as secret", () => {
    const payload = {
      "bail_bond_record": "hunter2secretvalue",
      "bail_hearing_record": "hunter2secretvalue",
      "pretrial_release_record": "hunter2secretvalue",
      "ankle_monitor_record": "hunter2secretvalue",
      "bailBondRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["bail_bond_record"]).toBe("[REDACTED]");
    expect(scrubbed["bail_hearing_record"]).toBe("[REDACTED]");
    expect(scrubbed["pretrial_release_record"]).toBe("[REDACTED]");
    expect(scrubbed["ankle_monitor_record"]).toBe("[REDACTED]");
    expect(scrubbed["bailBondRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?bail_bond_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?bail_bond_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-bail-bond-record": "hunter2secretvalue" })["x-bail-bond-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
