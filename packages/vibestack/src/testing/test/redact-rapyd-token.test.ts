import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "rak_ABCDEFABCDE" + "FABCDEFABCDEF12",
    "rsk_abcdefabcdefabcdefabcd" + "efabcdef12abcdefabcdefabcd",
];

describe("redact.ts rapyd token", () => {
  it("redacts and detects Rapyd access and secret keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("rapyd-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
