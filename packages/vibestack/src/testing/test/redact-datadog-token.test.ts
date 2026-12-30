import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "ddapp_ab1cd2ef3gh4ij" + "5kl6mn7op8qr9st0uv2w",
];

describe("redact.ts datadog token", () => {
  it("redacts and detects Datadog application keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("datadog-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
