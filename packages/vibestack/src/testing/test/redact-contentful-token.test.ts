import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "CFPAT-" + "a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8s9T0u1V2";

describe("redact.ts contentful token", () => {
  it("redacts and detects a Contentful token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("contentful-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
