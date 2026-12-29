import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "sk.eyJ1IjoiXk9Qm2Zp7Rt4Vw8Ny3Bc6Df1Gh" + "5Jk0Ls9Qw2Er5T.y8Ui3Op6As7Df9Gh2Jk4Lz";

describe("redact.ts mapbox token", () => {
  it("redacts and detects Mapbox secret tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("mapbox-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
