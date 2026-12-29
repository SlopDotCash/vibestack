import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "LTAIXK9Q" + "M2ZP7RT4VW8NY3BC";

describe("redact.ts alibaba token", () => {
  it("redacts and detects Alibaba Cloud access key IDs by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("alibaba-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
