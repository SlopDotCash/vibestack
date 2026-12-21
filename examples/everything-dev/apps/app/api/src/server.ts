// spec/counter/index.md, "oRPC procedures and UI mount route"
import fs from "node:fs";
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ORPCError } from "@orpc/server";
import type { State } from "../gen/counter.effect.ts";
import * as counter from "../gen/counter.ts";
import { AuthorizationError, type PluginAuthContext } from "./auth.ts";
import { CounterRefusalError, createCounterService, StorageCorruptionError } from "./service.ts";
import { createPgliteStateStore, type PgliteStateStore, type PluginStateStore } from "./storage.ts";

const CONTENT_TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

export interface CounterServerOptions {
  readonly port?: number;
  readonly host?: string;
  readonly store?: PluginStateStore;
  readonly uiDistDir?: string;
  readonly webhookBaseUrl?: string;
}

export interface RunningCounterServer {
  readonly url: string;
  readonly port: number;
  readonly close: () => Promise<void>;
}

function authFromHeaders(req: IncomingMessage): PluginAuthContext {
  const roleHeader = req.headers["x-demo-role"];
  const rawRole = Array.isArray(roleHeader) ? roleHeader[0] : roleHeader;
  if (rawRole === "admin" || rawRole === "owner") {
    return { session: { user: { id: "demo-admin" }, activeOrganizationRole: "admin" } };
  }
  if (rawRole === "member") {
    return { session: { user: { id: "demo-member" }, activeOrganizationRole: "member" } };
  }
  return { session: null };
}

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > 65_536) {
        reject(new Error("Request body too large."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      const text = Buffer.concat(chunks).toString("utf8").trim();
      if (!text) {
        resolve(undefined);
        return;
      }
      try {
        resolve(JSON.parse(text));
      } catch {
        reject(new CounterRefusalError("NOT_AN_EVENT", "Invalid JSON payload."));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": String(Buffer.byteLength(payload)),
  });
  res.end(payload);
}

function describeRefusal(error: unknown): { readonly code: string; readonly message: string } {
  if (error instanceof AuthorizationError) {
    return { code: error.code, message: error.message };
  }
  if (error instanceof CounterRefusalError) {
    return { code: error.code, message: error.message };
  }
  if (error instanceof StorageCorruptionError) {
    return { code: "STORAGE_CORRUPTION", message: `Corrupted stored state at ${error.key}.` };
  }
  if (error instanceof ORPCError) {
    return { code: String(error.code), message: error.message };
  }
  return { code: "REFUSED", message: error instanceof Error ? error.message : "Operation refused." };
}

function serveStaticUi(uiDistDir: string, pathname: string, res: ServerResponse): boolean {
  const target = pathname === "/" || pathname === counter.counterMount.route || pathname === `${counter.counterMount.route}/`
    ? path.join(uiDistDir, "index.html")
    : path.resolve(uiDistDir, pathname.replace(/^\/+/, ""));
  const rel = path.relative(uiDistDir, target);
  if (rel.startsWith("..") || path.isAbsolute(rel)) return false;
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) return false;
  const ext = path.extname(target).toLowerCase();
  const contentType = CONTENT_TYPES[ext] ?? "application/octet-stream";
  const data = fs.readFileSync(target);
  res.writeHead(200, {
    "content-type": contentType,
    "content-length": String(data.length),
  });
  res.end(data);
  return true;
}

function isLocalAddress(address: string | undefined): boolean {
  const normalized = (address ?? "").replace(/^::ffff:/, "");
  if (normalized === "::1" || normalized.startsWith("127.")) return true;
  return Object.values(os.networkInterfaces()).some((entries) =>
    (entries ?? []).some((entry) => entry.address === normalized),
  );
}

export function isAllowedAppDirRequest(req: Pick<IncomingMessage, "method" | "headers">, peer: string | undefined): boolean {
  if (req.method !== "GET") return false;
  if (req.headers.origin !== undefined) return false;
  const secFetch = req.headers["sec-fetch-site"];
  if (secFetch !== undefined && secFetch !== "none") return false;
  const hostName = URL.parse(`http://${req.headers.host ?? ""}`)?.hostname.replace(/^\[(.*)\]$/, "$1") ?? "";
  if (hostName !== "localhost" && net.isIP(hostName) === 0) return false;
  return isLocalAddress(peer);
}

export async function startCounterServer(options: CounterServerOptions = {}): Promise<RunningCounterServer> {
  let ownedStore: PgliteStateStore | undefined;
  let store: PluginStateStore;
  if (options.store) {
    store = options.store;
  } else {
    ownedStore = createPgliteStateStore();
    store = ownedStore;
  }
  const service = createCounterService({
    store,
    webhook: options.webhookBaseUrl ? { baseUrl: options.webhookBaseUrl } : undefined,
  });
  const apiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const defaultUiDist = path.resolve(apiRoot, "../ui/dist");
  const uiDistDir = options.uiDistDir ?? defaultUiDist;

  const readCurrentState = async (): Promise<State | undefined> => {
    try {
      return await service.rpc.get({ session: null });
    } catch {
      return undefined;
    }
  };

  const server = http.createServer((req, res) => {
    void (async () => {
      const parsed = new URL(req.url ?? "/", "http://127.0.0.1");
      const pathname = parsed.pathname;

      if (pathname === "/favicon.ico") {
        res.writeHead(204);
        res.end();
        return;
      }

      if (pathname === "/__vibestack/app-dir") {
        if (!isAllowedAppDirRequest(req, req.socket.remoteAddress)) {
          sendJson(res, 404, { ok: false, error: { code: "NOT_FOUND", message: "Route not found." } });
          return;
        }
        sendJson(res, 200, { root: apiRoot, name: "everything-dev", lang: "ts" });
        return;
      }

      if (pathname === "/health") {
        sendJson(res, 200, { ok: true, plugin: service.name });
        return;
      }

      if (pathname.startsWith("/rpc/")) {
        const context = authFromHeaders(req);
        try {
          if (pathname === `/rpc/${counter.getEndpoint.procedure}` && (req.method === "GET" || req.method === "POST")) {
            const state = await service.rpc.get(context);
            sendJson(res, 200, { ok: true, state });
            return;
          }
          if (pathname === `/rpc/${counter.incrementEndpoint.procedure}` && req.method === "POST") {
            const body = await readJsonBody(req);
            const state = await service.rpc.increment(body, context);
            sendJson(res, 200, { ok: true, state });
            return;
          }
          if (pathname === `/rpc/${counter.decrementEndpoint.procedure}` && req.method === "POST") {
            const body = await readJsonBody(req);
            const state = await service.rpc.decrement(body, context);
            sendJson(res, 200, { ok: true, state });
            return;
          }
          if (pathname === `/rpc/${counter.resetEndpoint.procedure}` && req.method === "POST") {
            const state = await service.rpc.reset(context);
            sendJson(res, 200, { ok: true, state });
            return;
          }
          sendJson(res, 200, { ok: false, error: { code: "NOT_FOUND", message: `Unknown procedure ${pathname}` } });
          return;
        } catch (error) {
          const state = await readCurrentState();
          sendJson(res, 200, { ok: false, error: describeRefusal(error), ...(state ? { state } : {}) });
          return;
        }
      }

      if (req.method === "GET" && serveStaticUi(uiDistDir, pathname, res)) {
        return;
      }

      sendJson(res, 404, { ok: false, error: { code: "NOT_FOUND", message: "Route not found." } });
    })();
  });

  const host = options.host ?? "127.0.0.1";
  const requestedPort = options.port ?? 5173;

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(requestedPort, host, () => {
      server.off("error", reject);
      resolve();
    });
  });

  const address = server.address();
  const actualPort = typeof address === "object" && address !== null ? address.port : requestedPort;
  const url = `http://${host}:${actualPort}`;

  return {
    url,
    port: actualPort,
    close: async () => {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      if (ownedStore) {
        await ownedStore.close();
      }
    },
  };
}

function parseHostArg(argv: readonly string[]): string {
  const flagIndex = argv.indexOf("--host");
  const flagHost = flagIndex >= 0 ? argv[flagIndex + 1] : undefined;
  if (flagHost) {
    return flagHost;
  }
  const envHost = process.env.HOST?.trim();
  return envHost && envHost.length > 0 ? envHost : "127.0.0.1";
}

function parsePortArg(argv: readonly string[]): number {
  const flagIndex = argv.indexOf("--port");
  if (flagIndex >= 0 && argv[flagIndex + 1] !== undefined) {
    const parsed = Number(argv[flagIndex + 1]);
    if (Number.isInteger(parsed) && parsed >= 0) return parsed;
  }
  const envPort = process.env.PORT;
  if (envPort !== undefined) {
    const parsed = Number(envPort);
    if (Number.isInteger(parsed) && parsed >= 0) return parsed;
  }
  return 5173;
}

const isEntrypoint = process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  const host = parseHostArg(process.argv.slice(2));
  const port = parsePortArg(process.argv.slice(2));
  const running = await startCounterServer({ host, port });
  const announceHost = host === "0.0.0.0" ? "127.0.0.1" : host;
  process.stdout.write(`Local: http://${announceHost}:${running.port}${counter.counterMount.route}\n`);
  const shutdown = () => {
    void running.close().finally(() => process.exit(0));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
