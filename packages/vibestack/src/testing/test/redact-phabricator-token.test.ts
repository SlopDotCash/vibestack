import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "api-ab1cd2ef3gh4" + "ij5kl6mn7op8qr9s",
];

describe("redact.ts phabricator token", () => {
  it("redacts and detects Phabricator Conduit API tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("phabricator-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
