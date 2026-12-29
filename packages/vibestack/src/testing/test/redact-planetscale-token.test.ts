import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pscale_tkn_Ab3dEf6hIj" + "KlMnOpQrStUvWxYz012345";

describe("redact.ts planetscale token", () => {
  it("redacts and detects a PlanetScale token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("planetscale-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
