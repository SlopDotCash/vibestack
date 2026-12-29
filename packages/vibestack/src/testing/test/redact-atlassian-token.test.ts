import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "ATATT3xFfGF0" + "a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8s9T0u1V2w3X4y5Z6a7B8c9D0e1F2=ABC12345";

describe("redact.ts atlassian token", () => {
  it("redacts and detects a Atlassian token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("atlassian-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
