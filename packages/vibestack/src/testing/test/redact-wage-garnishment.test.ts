import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts wage-garnishment", () => {
  it("treats wage-garnishment as secret", () => {
    const payload = {
      "wage_garnishment_record": "hunter2secretvalue",
      "civil_judgment_record": "hunter2secretvalue",
      "small_claims_record": "hunter2secretvalue",
      "property_lien_record": "hunter2secretvalue",
      "wageGarnishmentRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["wage_garnishment_record"]).toBe("[REDACTED]");
    expect(scrubbed["civil_judgment_record"]).toBe("[REDACTED]");
    expect(scrubbed["small_claims_record"]).toBe("[REDACTED]");
    expect(scrubbed["property_lien_record"]).toBe("[REDACTED]");
    expect(scrubbed["wageGarnishmentRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?wage_garnishment_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?wage_garnishment_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-wage-garnishment-record": "hunter2secretvalue" })["x-wage-garnishment-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
