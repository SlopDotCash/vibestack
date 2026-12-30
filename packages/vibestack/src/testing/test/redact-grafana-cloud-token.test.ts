import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "glc_ab1cd2ef3gh4ij5kl6mn7op8qr9st0uv2wx4yz6" + "ab1cd2ef3gh4ij5kl6mn7op8qr9st0uv2wx4yz6ab==",
];

describe("redact.ts grafana-cloud token", () => {
  it("redacts and detects Grafana Cloud access policy tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("grafana-cloud-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
