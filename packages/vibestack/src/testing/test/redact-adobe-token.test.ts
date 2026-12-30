import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "p8e-ab1cd2ef3gh4ij" + "5kl6mn7op8qr9st0uv",
];

describe("redact.ts adobe token", () => {
  it("redacts and detects Adobe client secrets by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("adobe-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
