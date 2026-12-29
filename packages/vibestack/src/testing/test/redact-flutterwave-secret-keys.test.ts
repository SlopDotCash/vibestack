import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["FLWSECK_TEST-" + "0123456789abcdef0123456789abcdef" + "-X", "FLWSECK-" + "0123456789abcdef0123456789abcdef" + "-X"];

describe("redact.ts flutterwave-secret-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("flutterwave-secret-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
