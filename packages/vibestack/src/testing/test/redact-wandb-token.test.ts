import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "wandb_v1_ab1cd2ef3gh4ij5kl6mn7op8qr9st0uv2w" + "x4yz6ab1cd2ef3gh4ij5kl6mn7op8qr9st0uv2wx4yz",
];

describe("redact.ts wandb token", () => {
  it("redacts and detects Weights & Biases API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("wandb-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
