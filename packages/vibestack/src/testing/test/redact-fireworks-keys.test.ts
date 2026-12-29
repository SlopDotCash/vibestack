import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["fw_" + "aB3dE6gH9jK2mN5pQ8sT1vW4"];

describe("redact.ts fireworks-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("fireworks-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
