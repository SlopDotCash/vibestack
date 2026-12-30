import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "api_live.abcdefghijk" + "lmnopqrstuvwxyzabcdef",
    "api_sandbox.fedcbazyxw" + "vutsrqponmlkjihgfedcba",
];

describe("redact.ts onfido token", () => {
  it("redacts and detects Onfido API tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("onfido-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
