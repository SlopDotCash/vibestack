import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "DefaultEndpointsProtocol=https;AccountName=foo;AccountKey=" + "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789AbCdEfGhIjKlMnOpQrStUvWxYz0123456789AbCdEfGhIj==" + ";EndpointSuffix=core.windows.net";

describe("redact.ts azure account key", () => {
  it("redacts and detects an Azure storage AccountKey by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain("AbCdEfGhIjKlMnOpQrStUvWxYz0123456789AbCdEfGhIjKlMnOpQrStUvWxYz0123456789AbCdEfGhIj==");
    expect(findSecrets(token).map((match) => match.reason)).toContain("azure-account-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
