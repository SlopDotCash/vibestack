import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts phone-number", () => {
  it("treats phone-number as secret", () => {
    const payload = {
      "phone_number": "hunter2secretvalue",
      "mobile_number": "hunter2secretvalue",
      "telephone_number": "hunter2secretvalue",
      "cell_phone": "hunter2secretvalue",
      "phoneNumber": "hunter2secretvalue",
      phone_country_code: "62",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["phone_number"]).toBe("[REDACTED]");
    expect(scrubbed["mobile_number"]).toBe("[REDACTED]");
    expect(scrubbed["telephone_number"]).toBe("[REDACTED]");
    expect(scrubbed["cell_phone"]).toBe("[REDACTED]");
    expect(scrubbed["phoneNumber"]).toBe("[REDACTED]");
    expect(scrubbed.phone_country_code).toBe("62");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?phone_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?phone_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-phone-number": "hunter2secretvalue" })["x-phone-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
