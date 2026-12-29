import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "RGAPI-01234567" + "-89ab-cdef-0123-456789abcdef";

describe("redact.ts riot token", () => {
  it("redacts and detects Riot Games API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("riot-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
