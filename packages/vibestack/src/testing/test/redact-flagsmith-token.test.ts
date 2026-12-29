import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "ser." + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7O";

describe("redact.ts flagsmith token", () => {
  it("redacts and detects Flagsmith server-side environment keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("flagsmith-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
