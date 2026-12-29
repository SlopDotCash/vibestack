import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "lsv2_pt_0123456789abcdef" + "0123456789abcdef01234567";

describe("redact.ts langsmith token", () => {
  it("redacts and detects a LangSmith token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("langsmith-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
