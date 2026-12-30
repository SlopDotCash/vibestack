import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "tk_ab1cd2ef3gh4i" + "j5kl6mn7op8qr9st",
];

describe("redact.ts ntfy token", () => {
  it("redacts and detects ntfy access tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("ntfy-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
