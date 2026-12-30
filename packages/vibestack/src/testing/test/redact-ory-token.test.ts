import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "ory_pat_ab1cd2ef3gh4ij5k" + "l6mn7op8qr9st0uv2wx4yz6a",
];

describe("redact.ts ory token", () => {
  it("redacts and detects Ory API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("ory-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
