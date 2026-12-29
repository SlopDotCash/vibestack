import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "dapi0123456789abcd" + "ef0123456789abcdef";

describe("redact.ts databricks token", () => {
  it("redacts and detects a Databricks token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("databricks-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
