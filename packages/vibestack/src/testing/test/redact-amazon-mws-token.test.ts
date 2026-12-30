import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "amzn.mws.01234567-89ab" + "-cdef-0123-456789abcdef",
];

describe("redact.ts amazon-mws token", () => {
  it("redacts and detects Amazon MWS auth tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("amazon-mws-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
