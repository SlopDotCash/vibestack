import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "ya29." + "a0AfH6SMBx1234567890abcdefghijklmnopqrstuv";

describe("redact.ts google-ya29 token", () => {
  it("redacts and detects a Google OAuth access token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("google-oauth-access-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
