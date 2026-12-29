import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const id = "123e4567-e89b-42d3-a456-426614174000";
const tokens = ["sdk-" + id, "api-" + id, "mob-" + id];

describe("redact.ts launchdarkly-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("launchdarkly-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
