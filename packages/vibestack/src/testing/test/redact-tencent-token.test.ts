import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "AKID" + "a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8";

describe("redact.ts tencent token", () => {
  it("redacts and detects a Tencent Cloud token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("tencent-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
