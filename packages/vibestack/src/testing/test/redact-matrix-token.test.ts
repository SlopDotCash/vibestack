import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "syt_alice_" + "a1B2c3D4e5F6g7H8i9J0_0123abcd";

describe("redact.ts matrix token", () => {
  it("redacts and detects a Matrix token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("matrix-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
