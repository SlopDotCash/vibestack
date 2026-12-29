import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "sq0atp-" + "0123456789abcdefghijkl";

describe("redact.ts square token", () => {
  it("redacts and detects a Square token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("square-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
