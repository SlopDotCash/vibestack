import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "ol_api_aaaaaaaaaaaaaaa" + "aaaaaaaaaaaaaaaaaaaaaaa",
];

describe("redact.ts outline token", () => {
  it("redacts and detects Outline API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("outline-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
