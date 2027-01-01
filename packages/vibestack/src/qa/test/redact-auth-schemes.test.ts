import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact auth scheme and signature strings", () => {
  it("redacts Digest, Negotiate and signature header values in free text", () => {
    expect(
      redactStringSecrets(
        'Authorization: Digest username="alice", response="0123456789abcdef0123456789abcdef"',
      ),
    ).toBe("Authorization: [REDACTED]");
    expect(
      redactStringSecrets("Authorization: Negotiate YII0123456789abcdef0123456789abcdef"),
    ).toBe("Authorization: [REDACTED]");
    expect(
      redactStringSecrets(
        "Stripe-Signature: t=1234567890,v1=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
      ),
    ).toBe("[REDACTED]");
    expect(
      findSecrets({ note: 'Authorization: Digest username="alice", response="0123456789abcdef0123456789abcdef"' }).map(
        (match) => match.reason,
      ),
    ).toEqual(["digest-negotiate-auth"]);
    expect(redactStringSecrets("theme is dark")).toBe("theme is dark");
    expect(redactStringSecrets("Digest of the meeting notes")).toBe("Digest of the meeting notes");
    expect(redactStringSecrets("signature: verification failed")).toBe("signature: verification failed");
  });
});
