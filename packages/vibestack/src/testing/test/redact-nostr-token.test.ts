import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "nsec1qpzry9x8gf2tvdw0" + "s3jn54khce6mua7lqpzry9x8gf2tvdw0s3jn54khce";

describe("redact.ts nostr token", () => {
  it("redacts and detects Nostr secret keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("nostr-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
