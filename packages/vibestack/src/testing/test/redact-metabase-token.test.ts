import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "mb_ab1cd2ef3gh4ij5kl6mn" + "7op8qr9st0uv2wx4yz6ab1=",
];

describe("redact.ts metabase token", () => {
  it("redacts and detects Metabase API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("metabase-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
