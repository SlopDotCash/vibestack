import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "dop_v1_0123456789abcdef0123456789ab" + "cdef0123456789abcdef0123456789abcdef";

describe("redact.ts digitalocean token", () => {
  it("redacts and detects a DigitalOcean token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("digitalocean-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
