import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "1//0e" + "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcd";

describe("redact.ts google refresh token", () => {
  it("redacts and detects a Google OAuth refresh token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("google-refresh-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
