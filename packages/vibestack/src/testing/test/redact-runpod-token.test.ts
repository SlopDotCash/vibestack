import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "rpa_ab1cd2ef3gh4ij5kl6" + "mn7op8qr9st0uv2wx4yz6a",
];

describe("redact.ts runpod token", () => {
  it("redacts and detects RunPod API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("runpod-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
