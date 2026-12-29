import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "scp-live-" + "aB3dE5gH7jK9mN2pQ4sT6vW8xY0zA1";

describe("redact.ts scrapfly token", () => {
  it("redacts and detects Scrapfly API keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("scrapfly-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
