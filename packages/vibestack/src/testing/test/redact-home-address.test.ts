import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts home-address", () => {
  it("treats home-address as secret", () => {
    const payload = {
      "home_address": "hunter2secretvalue",
      "street_address": "hunter2secretvalue",
      "residential_address": "hunter2secretvalue",
      "mailing_address": "hunter2secretvalue",
      "homeAddress": "hunter2secretvalue",
      address_country: "ID",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["home_address"]).toBe("[REDACTED]");
    expect(scrubbed["street_address"]).toBe("[REDACTED]");
    expect(scrubbed["residential_address"]).toBe("[REDACTED]");
    expect(scrubbed["mailing_address"]).toBe("[REDACTED]");
    expect(scrubbed["homeAddress"]).toBe("[REDACTED]");
    expect(scrubbed.address_country).toBe("ID");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?home_address=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?home_address=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-home-address": "hunter2secretvalue" })["x-home-address"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
