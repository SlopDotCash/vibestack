import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "hbp_" + "a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8s9T0";

describe("redact.ts honeybadger token", () => {
  it("redacts and detects a Honeybadger token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("honeybadger-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
