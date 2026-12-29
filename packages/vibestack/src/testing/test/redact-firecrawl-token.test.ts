import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "fc-0123456789abcd" + "ef0123456789abcdef";

describe("redact.ts firecrawl token", () => {
  it("redacts and detects a Firecrawl token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("firecrawl-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
