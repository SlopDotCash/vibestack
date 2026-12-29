export async function readBoundedBytes(res: Response, maxBodyBytes: number): Promise<Uint8Array<ArrayBuffer>> {
  const declaredHeader = res.headers.get("content-length");
  if (declaredHeader !== null && declaredHeader.trim() !== "") {
    const declared = Number(declaredHeader);
    if (Number.isFinite(declared) && declared > maxBodyBytes) {
      void res.body?.cancel().catch(() => undefined);
      throw new Error(`Response body exceeds maximum size (${maxBodyBytes} bytes)`);
    }
  }
  if (!res.body) {
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.byteLength > maxBodyBytes) {
      throw new Error(`Response body exceeds maximum size (${maxBodyBytes} bytes)`);
    }
    return bytes;
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      total += value.byteLength;
      if (total > maxBodyBytes) {
        await reader.cancel().catch(() => undefined);
        throw new Error(`Response body exceeds maximum size (${maxBodyBytes} bytes)`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

export function loopbackOrigin(baseUrl: string): string {
  const url = URL.parse(baseUrl);
  if (
    !url || !["http:", "https:"].includes(url.protocol)
    || !["127.0.0.1", "[::1]", "localhost"].includes(url.hostname)
    || url.username || url.password || url.href !== `${url.origin}/`
  ) {
    throw new Error("Expected a loopback HTTP(S) origin without credentials, path, query or fragment");
  }
  return url.origin;
}

export function catalogOrigin(baseUrl?: string): string {
  const configured = typeof process === "undefined" ? undefined : process.env?.VIBESTACK_TWINS_URL;
  return loopbackOrigin(baseUrl ?? configured ?? "http://127.0.0.1:4319");
}

export async function loadLocalCatalog(
  origin: string, path: "/api/catalog" | "/api/emulators" | "/api/providers" | "/api/tasks", fetchImpl: typeof fetch = fetch, run?: string,
): Promise<unknown> {
  const url = origin + path + (path === "/api/tasks" && run !== undefined ? "?run=" + encodeURIComponent(run) : "");
  const response = await fetchImpl(url, {
    signal: AbortSignal.timeout(5000),
    ...(run === undefined ? {} : { headers: { "x-vibestack-namespace": run }, cache: "no-store" as const }),
    redirect: "error",
    credentials: "omit",
    referrerPolicy: "no-referrer",
  }).catch((cause: unknown) => {
    throw new Error(`Cannot load ${url}. Start the local twin server or set VIBESTACK_TWINS_URL.`, { cause });
  });
  if (!response.ok || response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
    await response.body?.cancel();
    throw new Error(`Expected JSON from ${url}, received HTTP ${response.status}`);
  }
  const content = await readBoundedBytes(response, 1024 * 1024);
  try {
    return JSON.parse(new TextDecoder().decode(content));
  } catch {
    throw new Error(`Invalid JSON from ${url}`);
  }
}
