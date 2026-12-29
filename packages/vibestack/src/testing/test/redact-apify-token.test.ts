import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "apify_api_" + "a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8";

describe("redact.ts apify token", () => {
  it("redacts and detects a Apify token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("apify-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
