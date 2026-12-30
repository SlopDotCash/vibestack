import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "zpka_ab1cd2ef3gh4ij5kl" + "6mn7op8qr9st0uv_ab1cd2",
];

describe("redact.ts zuplo token", () => {
  it("redacts and detects Zuplo API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("zuplo-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
