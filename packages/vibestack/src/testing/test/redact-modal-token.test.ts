import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "as-" + "aB3dE5gH7jK9mN2pQ4sT6v";

describe("redact.ts modal token", () => {
  it("redacts and detects Modal API tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("modal-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
