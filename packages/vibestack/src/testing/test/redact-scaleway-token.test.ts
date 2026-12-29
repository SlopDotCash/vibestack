import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "SCWSECRET-01234" + "567-89ab-cdef-0123-456789abcdef";

describe("redact.ts scaleway token", () => {
  it("redacts and detects Scaleway secret keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("scaleway-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
