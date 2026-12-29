import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "plane_api_" + "aB3dE5gH7jK9mN2pQ4sT6vW8xY0zA1";

describe("redact.ts plane token", () => {
  it("redacts and detects Plane API tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("plane-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
