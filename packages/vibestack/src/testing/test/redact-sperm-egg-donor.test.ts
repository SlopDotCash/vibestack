import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts sperm-egg-donor", () => {
  it("treats sperm-egg-donor as secret", () => {
    const payload = {
      "sperm_donor_record": "hunter2secretvalue",
      "egg_donor_record": "hunter2secretvalue",
      "gamete_donor_record": "hunter2secretvalue",
      "donor_conception_record": "hunter2secretvalue",
      "spermDonorRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["sperm_donor_record"]).toBe("[REDACTED]");
    expect(scrubbed["egg_donor_record"]).toBe("[REDACTED]");
    expect(scrubbed["gamete_donor_record"]).toBe("[REDACTED]");
    expect(scrubbed["donor_conception_record"]).toBe("[REDACTED]");
    expect(scrubbed["spermDonorRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?sperm_donor_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?sperm_donor_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-sperm-donor-record": "hunter2secretvalue" })["x-sperm-donor-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
