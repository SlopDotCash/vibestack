import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts booking-reference", () => {
  it("treats booking-reference as secret", () => {
    const payload = {
      "booking_reference": "hunter2secretvalue",
      "reservation_code": "hunter2secretvalue",
      "record_locator": "hunter2secretvalue",
      "confirmation_number": "hunter2secretvalue",
      "pnr": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["booking_reference"]).toBe("[REDACTED]");
    expect(scrubbed["reservation_code"]).toBe("[REDACTED]");
    expect(scrubbed["record_locator"]).toBe("[REDACTED]");
    expect(scrubbed["confirmation_number"]).toBe("[REDACTED]");
    expect(scrubbed["pnr"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?booking_reference=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?booking_reference=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-booking-reference": "hunter2secretvalue" })["x-booking-reference"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
