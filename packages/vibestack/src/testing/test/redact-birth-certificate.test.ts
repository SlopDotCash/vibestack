import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts birth-certificate", () => {
  it("treats birth-certificate as secret", () => {
    const payload = {
      "birth_certificate_number": "hunter2secretvalue",
      "marriage_certificate_number": "hunter2secretvalue",
      "death_certificate_number": "hunter2secretvalue",
      "birthCertificateNumber": "hunter2secretvalue",
      certificate_type: "birth",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["birth_certificate_number"]).toBe("[REDACTED]");
    expect(scrubbed["marriage_certificate_number"]).toBe("[REDACTED]");
    expect(scrubbed["death_certificate_number"]).toBe("[REDACTED]");
    expect(scrubbed["birthCertificateNumber"]).toBe("[REDACTED]");
    expect(scrubbed.certificate_type).toBe("birth");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?birth_certificate_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?birth_certificate_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-birth-certificate-number": "hunter2secretvalue" })["x-birth-certificate-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
