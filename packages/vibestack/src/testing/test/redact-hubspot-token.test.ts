import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pat-na1-01234567-89ab-" + "cdef-0123-456789abcdef";

describe("redact.ts hubspot token", () => {
  it("redacts and detects a HubSpot token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("hubspot-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
