import { describe, expect, it } from "vitest";
import { isSecretHeaderName, redactHeaders } from "../../redact.ts";

describe("redact session id headers", () => {
  it("redacts session-id headers, keeps tracing controls", () => {
    expect(isSecretHeaderName("session-id")).toBe(true);
    expect(isSecretHeaderName("X-Session-Id")).toBe(true);
    expect(isSecretHeaderName("x-request-id")).toBe(false);
    expect(isSecretHeaderName("content-type")).toBe(false);
    expect(
      redactHeaders({
        "x-session-id": "abc123def456",
        "session-id": "abc123def456",
        "x-request-id": "req-123",
        "content-type": "application/json",
      }),
    ).toEqual({
      "x-session-id": "[REDACTED]",
      "session-id": "[REDACTED]",
      "x-request-id": "req-123",
      "content-type": "application/json",
    });
  });
});
