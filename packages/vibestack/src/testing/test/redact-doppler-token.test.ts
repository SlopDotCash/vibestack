import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "dp.pt.Ab3dEf6hIjKlMnOpQ" + "rStUvWxYz0123456789abcd";

describe("redact.ts doppler token", () => {
  it("redacts and detects a Doppler token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("doppler-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
