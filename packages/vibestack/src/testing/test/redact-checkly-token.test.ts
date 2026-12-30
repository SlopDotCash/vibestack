import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "cu_ab1cd2ef3gh4i" + "j5kl6mn7op8qr9st0",
];

describe("redact.ts checkly token", () => {
  it("redacts and detects Checkly API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("checkly-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
