import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "FQoGZXIvYXdzEabcdefghijklmnopqrstuvwxyzabc" + "defabcdefghijklmnopqrstuvwxyzabcdefabcdefgh",
];

describe("redact.ts aws-session token", () => {
  it("redacts and detects AWS session tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("aws-session-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
