import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["bkua_" + "0123456789abcdef0123456789abcdef01234567"];

describe("redact.ts buildkite-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("buildkite-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
