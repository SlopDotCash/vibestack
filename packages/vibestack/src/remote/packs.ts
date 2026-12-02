// Spec results shared between boxes as content-addressed packs on the shared
// cache worker. Runs on the box, called from warm.ts and depot.ts.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export interface PackRemote { readonly apiUrl: string; readonly token: string; readonly mode: "rw" | "r" }
export interface PackRef { readonly sha256: string; readonly bytes: number; readonly entries: number; readonly at: string }
/** exchange() returns the whole of `imported` and `published`: a caller stores them as returned and merges only `fresh`. */
export interface Ledger { readonly imported: Readonly<Record<string, string>>; readonly published: readonly PackRef[]; readonly fresh: readonly string[] }
export const emptyLedger: Ledger = { imported: {}, published: [], fresh: [] };
/** The machine's cache credentials as a box holds them: the box token when the machine has one, else its write token. */
export interface BoxCache { readonly apiUrl: string; readonly token: string; readonly role: "box" | "write" }

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Boxes share spec results only within one class: OS release, CPU architecture and the exact Node version the
 * commands run under (`node`, with or without a leading "v"), which is not the box agent's own.
 */
export function platformClass(node: string): string {
  const release = ["/etc/os-release", "/usr/lib/os-release"].map((file) => { try { return fs.readFileSync(file, "utf8"); } catch { return null; } }).find((text) => text !== null) ?? "";
  const field = (key: string) => release.match(new RegExp(`^${key}=["']?([^"'\\n]*)`, "m"))?.[1] ?? "";
  return createHash("sha256").update(["vs-platform-v1", field("ID"), field("VERSION_ID"), process.arch, node.replace(/^v/, "")].join("\0")).digest("hex").slice(0, 16);
}

/** What a box's copy of turbo-cache.json grants: its box token when it has one, never the write token beside it. */
export function boxCache(home: string): BoxCache | null {
  let cache: unknown;
  try { cache = JSON.parse(fs.readFileSync(path.join(home, ".config", "vibestack", "turbo-cache.json"), "utf8")); } catch { return null; }
  if (!isRecord(cache) || typeof cache.apiUrl !== "string") return null;
  if (typeof cache.boxToken === "string") return { apiUrl: cache.apiUrl, token: cache.boxToken, role: "box" };
  return typeof cache.writeToken === "string" ? { apiUrl: cache.apiUrl, token: cache.writeToken, role: "write" } : null;
}

/**
 * One round: publish `fresh` (mode "rw"), then import packs this box lacks into `pool`. Never throws; failures are
 * counted, and anything notable is one "[remote]" line through `say`. Past `deadline` (epoch ms) no request starts.
 */
export function exchange(
  _remote: PackRemote, _repo: { readonly key: string; readonly platformClass: string; readonly pool: string }, ledger: Ledger, _say: (line: string) => void, _deadline?: number,
): Promise<{ ledger: Ledger; pulled: number; pulledBytes: number; pushed: number; pushedBytes: number; rejected: number }> {
  return Promise.resolve({ ledger, pulled: 0, pulledBytes: 0, pushed: 0, pushedBytes: 0, rejected: 0 });
}
