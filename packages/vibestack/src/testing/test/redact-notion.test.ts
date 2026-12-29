import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "ntn_" + "1234567890" + "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcd",
  "secret_" + "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcdEFG",
];

describe("redact.ts notion token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("notion-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
