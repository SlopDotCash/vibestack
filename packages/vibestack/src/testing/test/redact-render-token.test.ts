import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "rnd_Ab3dEf6hIjKlMn" + "OpQrStUvWxYz012345";

describe("redact.ts render token", () => {
  it("redacts and detects a Render token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("render-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
