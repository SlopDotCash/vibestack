import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts date-of-birth", () => {
  it("treats date-of-birth as secret", () => {
    const payload = {
      "date_of_birth": "hunter2secretvalue",
      "birth_date": "hunter2secretvalue",
      "dob": "hunter2secretvalue",
      "birthdate": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["date_of_birth"]).toBe("[REDACTED]");
    expect(scrubbed["birth_date"]).toBe("[REDACTED]");
    expect(scrubbed["dob"]).toBe("[REDACTED]");
    expect(scrubbed["birthdate"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?date_of_birth=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?date_of_birth=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-date-of-birth": "hunter2secretvalue" })["x-date-of-birth"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
