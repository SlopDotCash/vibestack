import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "BQab1cd2ef3gab1cd2ef3gab1cd2ef3gab1cd2ef3gab1cd2ef3gab1cd2ef3" + "gab1cd2ef3gab1cd2ef3gab1cd2ef3gab1cd2ef3gab1cd2ef3gab1cd2ef3g",
];

describe("redact.ts spotify token", () => {
  it("redacts and detects Spotify access tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("spotify-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
