import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts homeless-services", () => {
  it("treats homeless-services as secret", () => {
    const payload = {
      "homeless_shelter_stay_record": "hunter2secretvalue",
      "housing_assistance_record": "hunter2secretvalue",
      "food_bank_visit_record": "hunter2secretvalue",
      "soup_kitchen_visit_record": "hunter2secretvalue",
      "homelessShelterStayRecord": "hunter2secretvalue",
      shelter_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["homeless_shelter_stay_record"]).toBe("[REDACTED]");
    expect(scrubbed["housing_assistance_record"]).toBe("[REDACTED]");
    expect(scrubbed["food_bank_visit_record"]).toBe("[REDACTED]");
    expect(scrubbed["soup_kitchen_visit_record"]).toBe("[REDACTED]");
    expect(scrubbed["homelessShelterStayRecord"]).toBe("[REDACTED]");
    expect(scrubbed.shelter_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?homeless_shelter_stay_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?homeless_shelter_stay_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-homeless-shelter-stay-record": "hunter2secretvalue" })["x-homeless-shelter-stay-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
