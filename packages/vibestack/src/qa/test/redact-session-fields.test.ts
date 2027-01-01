import { describe, expect, it } from "vitest";
import { findSecrets, isSecretKeyName, redactPayload } from "../../redact.ts";

describe("redact session and verification code fields", () => {
  it("redacts session and one-time-code object fields, keeps telemetry controls", () => {
    expect(isSecretKeyName("session")).toBe(true);
    expect(isSecretKeyName("session_id")).toBe(true);
    expect(isSecretKeyName("sessionId")).toBe(true);
    expect(isSecretKeyName("verificationCode")).toBe(true);
    expect(isSecretKeyName("session_count")).toBe(false);
    expect(isSecretKeyName("theme")).toBe(false);
    expect(
      redactPayload({
        session: "abc123def",
        session_id: "abc123def",
        verification_code: "123456",
        session_count: 3,
        theme: "dark",
      }),
    ).toEqual({
      session: "[REDACTED]",
      session_id: "[REDACTED]",
      verification_code: "[REDACTED]",
      session_count: 3,
      theme: "dark",
    });
    expect(findSecrets({ session: "abc123def" })).toEqual([
      { path: "$.session", reason: "unredacted-secret-field:session" },
    ]);
  });
});
