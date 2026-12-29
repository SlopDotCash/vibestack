import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "gsk_" + "0123456789abcdef0123456789abcdef0123456789abcdef0123";

describe("redact.ts groq-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("groq-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
