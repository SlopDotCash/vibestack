import { expect, it } from "vitest";
import { loadLocalCatalog } from "../response.ts";

it("percent-encodes the run namespace in the tasks query", async () => {
  let seen = "";
  const fetchImpl = (async (url: string) => {
    seen = url;
    return new Response("{}", { headers: { "content-type": "application/json" } });
  }) as typeof fetch;
  await loadLocalCatalog("http://127.0.0.1:4319", "/api/tasks", fetchImpl, "a&admin=1#x y");
  expect(seen).toBe("http://127.0.0.1:4319/api/tasks?run=a%26admin%3D1%23x%20y");
});
