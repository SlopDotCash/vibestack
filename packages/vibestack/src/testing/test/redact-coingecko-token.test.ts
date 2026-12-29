import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "CG-" + "aB3dE5gH7jK9mN2pQ4sT6vW8x";

describe("redact.ts coingecko token", () => {
  it("redacts and detects CoinGecko API keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("coingecko-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
