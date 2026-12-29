import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "pub-c-" + "123e4567-e89b-42d3-a456-426614174000",
    "sec-c-" + "abc12345-def67890-ghi12345-jkl67890-mno12345-pqr6",
];

describe("redact.ts pubnub token", () => {
  it("redacts and detects PubNub keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("pubnub-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
