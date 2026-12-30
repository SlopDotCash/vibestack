import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "S=s1:U=0123abcd:E=18f0abcd1234:C=18f0abcd5678:P=1:A" + "=en-devtoken:V=2:H=0123456789abcdef0123456789abcdef",
];

describe("redact.ts evernote token", () => {
  it("redacts and detects Evernote developer tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("evernote-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
