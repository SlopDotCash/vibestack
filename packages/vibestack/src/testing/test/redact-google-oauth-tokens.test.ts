import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "ya29." + "aB3dEf7hJk1mNp5qRs9tUvWxYz2A4c";

describe("redact.ts google-oauth-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("google-oauth-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
