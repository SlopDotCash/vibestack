// Spec results shared between boxes. A pack is a framed archive of spec entry
// files stored on the Turbo remote cache under the sha256 of its own bytes.
// Sixteen writer slots per repository and platform class list the packs; a
// reader unions them and imports the packs it lacks, admitting each entry only
// when it decompresses to a well-formed spec result. Box side: Node built-ins only.
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { gunzipSync, zstdDecompressSync } from "node:zlib";

export interface PackRemote { readonly apiUrl: string; readonly token: string; readonly mode: "rw" | "r" }
/** A published pack: its key, size, entry count and when it was published. */
export interface PackRef { readonly sha256: string; readonly bytes: number; readonly entries: number; readonly at: string }
/** Per repo, per box: packs handled (sha256 -> when), packs this box published, and "<slug>/<name>" entries not yet published. */
export interface Ledger { readonly imported: Readonly<Record<string, string>>; readonly published: readonly PackRef[]; readonly fresh: readonly string[] }
export const emptyLedger: Ledger = { imported: {}, published: [], fresh: [] };
/** One file in a pack: `name` is "<slug>/<entry name>". */
export interface PackEntry { readonly name: string; readonly bytes: Uint8Array }

export interface Exchanged {
  readonly ledger: Ledger;
  /** Packs imported and their bytes. */
  readonly pulled: number;
  readonly pulledBytes: number;
  /** Packs published and their bytes. */
  readonly pushed: number;
  readonly pushedBytes: number;
  /** Entries admit() refused, plus packs whose bytes did not match their key or did not parse. */
  readonly rejected: number;
}

const MAGIC = Buffer.from("vspack1");
const PACK_BYTES = 32 * 1024 * 1024;
const SLOTS = 16;
const KEEP_MS = 30 * 24 * 60 * 60_000;
const PUTS_AT_ONCE = 2;
const GETS_AT_ONCE = 6;
const TRIES = 3;
const BACKOFF_MS = 1_000;
const REQUEST_MS = 120_000;
const MAX_ENTRY_TEXT = 256 * 1024 * 1024;
const ENTRY_FILE = /^([a-z]+)-(?:.*-)?[0-9a-f]{24}\.json\.(zst|gz)$/;
const SHA256 = /^[0-9a-f]{64}$/;
const INCOMING = ".incoming-";

const sha256 = (value: string | Uint8Array) => createHash("sha256").update(value).digest("hex");
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const u32 = (value: number) => { const out = Buffer.alloc(4); out.writeUInt32BE(value); return out; };
const framed = (name: string, bytes: number) => 8 + Buffer.byteLength(name) + bytes;

/** The archive format: "vspack1", then per entry a u32 name length, the UTF-8 name, a u32 byte length and the bytes. */
export function pack(entries: readonly PackEntry[]): Buffer {
  return Buffer.concat([MAGIC, ...entries.flatMap(({ name, bytes }) => {
    const encoded = Buffer.from(name);
    return [u32(encoded.length), encoded, u32(bytes.length), bytes];
  })]);
}

/** The entries of a pack, in order; throws on anything that is not exactly a pack. */
export function unpack(bytes: Uint8Array): PackEntry[] {
  const buffer = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (!buffer.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error("not a pack");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let at = MAGIC.length;
  const field = (length: number) => {
    if (at + length > buffer.length) throw new Error("truncated pack");
    at += length;
    return buffer.subarray(at - length, at);
  };
  const entries: PackEntry[] = [];
  while (at < buffer.length) {
    const name = decoder.decode(field(field(4).readUInt32BE()));
    entries.push({ name, bytes: field(field(4).readUInt32BE()) });
  }
  return entries;
}

/**
 * The boundary check for an entry file that came from another box: the name is a spec entry's,
 * the bytes decompress, and the first line is JSON whose `stage` is the name's prefix and whose `parts` is an object.
 */
export function admit(name: string, bytes: Uint8Array): boolean {
  const match = ENTRY_FILE.exec(name);
  if (!match) return false;
  try {
    const text = match[2] === "zst" ? zstdDecompressSync(bytes, { maxOutputLength: MAX_ENTRY_TEXT }) : gunzipSync(bytes, { maxOutputLength: MAX_ENTRY_TEXT });
    const end = text.indexOf(10);
    const why: unknown = JSON.parse(text.subarray(0, end < 0 ? text.length : end).toString("utf8"));
    return isRecord(why) && why.stage === match[1] && isRecord(why.parts);
  } catch {
    return false;
  }
}

/** Boxes share spec results only within one class: OS release, CPU architecture and exact Node version. */
export function platformClass(): string {
  const release = ["/etc/os-release", "/usr/lib/os-release"].map((file) => { try { return fs.readFileSync(file, "utf8"); } catch { return null; } }).find((text) => text !== null) ?? "";
  const field = (key: string) => release.match(new RegExp(`^${key}=["']?([^"'\\n]*)`, "m"))?.[1] ?? "";
  return sha256(["vs-platform-v1", field("ID"), field("VERSION_ID"), process.arch, process.version].join("\0")).slice(0, 16);
}

/** The writer slot a box with this id publishes to. */
export const slotOf = (id: string): number => createHash("sha256").update(id).digest().readUInt32BE(0) % SLOTS;

/** The remote key of one writer slot's index. */
export const slotKey = (repoKey: string, platform: string, slot: number): string =>
  sha256(`vs-spec-slot-v1\0${repoKey}\0${platform}\0${slot}`);

const isSlug = (slug: string) => slug.length > 0 && slug.length <= 200 && !/[/\\\0]/.test(slug) && slug !== "." && slug !== ".." && !slug.startsWith(INCOMING);

function entryPath(item: string): { slug: string; name: string } | null {
  const [slug, name, extra] = item.split("/");
  return slug !== undefined && name !== undefined && extra === undefined && isSlug(slug) && ENTRY_FILE.test(name) ? { slug, name } : null;
}

function isPackRef(value: unknown): value is PackRef {
  return isRecord(value) && typeof value.sha256 === "string" && SHA256.test(value.sha256)
    && Number.isSafeInteger(value.bytes) && (value.bytes as number) > 0 && (value.bytes as number) <= PACK_BYTES
    && Number.isSafeInteger(value.entries) && (value.entries as number) >= 0
    && typeof value.at === "string" && Number.isFinite(Date.parse(value.at));
}

function parseSlot(body: Buffer): PackRef[] {
  try {
    const slot: unknown = JSON.parse(body.toString("utf8"));
    return isRecord(slot) && slot.v === 1 && Array.isArray(slot.packs) ? slot.packs.filter(isPackRef).map(({ sha256, bytes, entries, at }) => ({ sha256, bytes, entries, at })) : [];
  } catch {
    return [];
  }
}

/** Every listed pack once, younger than KEEP_MS, oldest first. */
function union(lists: readonly (readonly PackRef[])[], now: number): PackRef[] {
  const byKey = new Map<string, PackRef>();
  for (const ref of lists.flat()) if (!byKey.has(ref.sha256) && now - Date.parse(ref.at) < KEEP_MS) byKey.set(ref.sha256, ref);
  return [...byKey.values()].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}

async function each<T>(items: readonly T[], width: number, work: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(width, items.length) }, async () => {
    while (next < items.length) await work(items[next++]!);
  }));
}

interface Reply { readonly status: number; readonly body: Buffer }

/** One Turbo v8 request, retried on a 5xx or a network failure; null (and a recorded failure) when every try failed. */
async function send(remote: PackRemote, failures: string[], method: "GET" | "PUT" | "POST", target: string, body?: Uint8Array | string): Promise<Reply | null> {
  let why = "";
  for (let attempt = 0; attempt < TRIES; attempt++) {
    if (attempt > 0) await sleep(BACKOFF_MS * 2 ** (attempt - 1));
    try {
      const response = await fetch(`${remote.apiUrl.replace(/\/+$/, "")}/v8/artifacts${target}?slug=vibestack`, {
        method, signal: AbortSignal.timeout(REQUEST_MS),
        headers: { Authorization: `Bearer ${remote.token}`, ...body === undefined ? {} : { "Content-Type": typeof body === "string" ? "application/json" : "application/octet-stream" } },
        ...body === undefined ? {} : { body: typeof body === "string" ? body : new Uint8Array(body) },
      });
      if (Number(response.headers.get("content-length") ?? 0) > PACK_BYTES) {
        await response.body?.cancel();
        failures.push(`${method} answered more than ${PACK_BYTES} bytes`);
        return null;
      }
      const reply = { status: response.status, body: Buffer.from(await response.arrayBuffer()) };
      if (reply.status < 500) return reply;
      why = `HTTP ${reply.status}`;
    } catch (error) {
      why = (error as Error).message;
    }
  }
  failures.push(`${method} ${why}`);
  return null;
}

/** Packs `fresh` from the pool and PUTs each pack; returns the published refs and the items still to publish. */
async function publish(remote: PackRemote, pool: string, fresh: readonly string[], failures: string[]): Promise<{ refs: PackRef[]; left: string[] }> {
  const batches: { items: string[]; size: number }[] = [];
  for (const item of new Set(fresh)) {
    const where = entryPath(item);
    let bytes: number;
    try { bytes = where ? fs.statSync(path.join(pool, where.slug, where.name)).size : -1; } catch { continue; }
    const size = framed(item, bytes);
    if (bytes < 0 || MAGIC.length + size > PACK_BYTES) continue;
    const last = batches.at(-1);
    if (last && last.size + size <= PACK_BYTES) { last.items.push(item); last.size += size; }
    else batches.push({ items: [item], size: MAGIC.length + size });
  }
  const refs: PackRef[] = [], left: string[] = [];
  await each(batches, PUTS_AT_ONCE, async ({ items }) => {
    const entries = items.flatMap((name) => { try { return [{ name, bytes: fs.readFileSync(path.join(pool, name)) }]; } catch { return []; } });
    if (entries.length === 0) return;
    const bytes = pack(entries), key = sha256(bytes);
    const reply = await send(remote, failures, "PUT", `/${key}`, bytes);
    if (reply?.status === 200) refs.push({ sha256: key, bytes: bytes.length, entries: entries.length, at: new Date().toISOString() });
    else {
      if (reply) failures.push(`PUT HTTP ${reply.status}`);
      left.push(...entries.map(({ name }) => name));
    }
  });
  return { refs, left };
}

/** Each slot's packs: [] when the slot does not exist, null when it could not be read. */
async function readSlots(remote: PackRemote, keys: readonly string[], failures: string[]): Promise<(PackRef[] | null)[] | null> {
  const query = await send(remote, failures, "POST", "", JSON.stringify({ hashes: keys }));
  if (!query || query.status !== 200) {
    if (query) failures.push(`POST HTTP ${query.status}`);
    return null;
  }
  let found: unknown;
  try { found = JSON.parse(query.body.toString("utf8")); } catch { found = null; }
  if (!isRecord(found)) { failures.push("POST answered no JSON object"); return null; }
  const slots: (PackRef[] | null)[] = keys.map(() => []);
  await each(keys.map((key, slot) => ({ key, slot })).filter(({ key }) => isRecord(found[key])), GETS_AT_ONCE, async ({ key, slot }) => {
    const reply = await send(remote, failures, "GET", `/${key}`);
    slots[slot] = reply?.status === 200 ? parseSlot(reply.body) : reply?.status === 404 ? [] : null;
  });
  return slots;
}

/** Links `bytes` into <pool>/<slug>/<name> through a scratch file; false when that name is already there. */
function place(pool: string, scratch: string, slug: string, name: string, bytes: Uint8Array): boolean {
  const target = path.join(pool, slug, name);
  if (fs.existsSync(target)) return false;
  const staged = path.join(scratch, name);
  fs.writeFileSync(staged, bytes);
  try {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.linkSync(staged, target);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") return false;
    throw error;
  } finally {
    fs.rmSync(staged, { force: true });
  }
}

const mb = (bytes: number) => (bytes / 1e6).toFixed(1);

/**
 * One round with the shared store for one repository: publish `fresh` as packs (mode "rw"), list this box's
 * slot as the union of what it holds and every pack this box published, then import the packs this box lacks
 * into `pool`. Never throws: a refused entry or pack counts as rejected, a failed request leaves its work for
 * the next round, and anything notable is one "[remote]" line through `say`.
 */
export async function exchange(remote: PackRemote, repo: { readonly key: string; readonly platformClass: string; readonly pool: string }, ledger: Ledger, say: (line: string) => void): Promise<Exchanged> {
  const own = slotOf(process.env.BOAT_ID || os.hostname());
  const failures: string[] = [];
  const now = Date.now();
  const imported: Record<string, string> = Object.fromEntries(Object.entries(ledger.imported).filter(([, at]) => now - Date.parse(at) < KEEP_MS));
  let published = union([ledger.published], now), fresh = [...ledger.fresh];
  let pushed = 0, pushedBytes = 0, pulled = 0, pulledBytes = 0, landed = 0, rejected = 0;
  let scratch: string | null = null;
  try {
    if (remote.mode === "rw" && fresh.length > 0) {
      const done = await publish(remote, repo.pool, fresh, failures);
      published = union([published, done.refs], now);
      fresh = done.left;
      pushed = done.refs.length;
      pushedBytes = done.refs.reduce((sum, ref) => sum + ref.bytes, 0);
    }
    const keys = Array.from({ length: SLOTS }, (_, slot) => slotKey(repo.key, repo.platformClass, slot));
    const slots = await readSlots(remote, keys, failures);
    if (slots) {
      const listed = slots[own];
      if (remote.mode === "rw" && listed && published.some((ref) => !listed.some((held) => held.sha256 === ref.sha256))) {
        const reply = await send(remote, failures, "PUT", `/${keys[own]!}`, Buffer.from(JSON.stringify({ v: 1, packs: union([listed, published], now) })));
        if (reply && reply.status !== 200) failures.push(`PUT HTTP ${reply.status}`);
      }
      const mine = new Set(published.map((ref) => ref.sha256));
      const wanted = union(slots.filter((slot): slot is PackRef[] => slot !== null), now).filter((ref) => !mine.has(ref.sha256) && !(ref.sha256 in imported)).reverse();
      if (wanted.length > 0) {
        fs.mkdirSync(repo.pool, { recursive: true });
        const incoming = scratch = fs.mkdtempSync(path.join(repo.pool, INCOMING));
        await each(wanted, GETS_AT_ONCE, async (ref) => {
          const reply = await send(remote, failures, "GET", `/${ref.sha256}`);
          if (!reply) return;
          if (reply.status === 404) { imported[ref.sha256] = new Date().toISOString(); return; }
          if (reply.status !== 200) { failures.push(`GET HTTP ${reply.status}`); return; }
          let entries: PackEntry[];
          try {
            if (sha256(reply.body) !== ref.sha256) throw new Error("pack bytes do not match their key");
            entries = unpack(reply.body);
          } catch {
            rejected++;
            imported[ref.sha256] = new Date().toISOString();
            return;
          }
          try {
            for (const entry of entries) {
              const where = entryPath(entry.name);
              if (!where || !admit(where.name, entry.bytes)) rejected++;
              else if (place(repo.pool, incoming, where.slug, where.name, entry.bytes)) landed++;
            }
            imported[ref.sha256] = new Date().toISOString();
            pulled++;
            pulledBytes += reply.body.length;
          } catch (error) {
            failures.push(`unpacking: ${(error as Error).message}`);
          }
        });
      }
    }
  } catch (error) {
    failures.push((error as Error).message);
  } finally {
    if (scratch) fs.rmSync(scratch, { recursive: true, force: true });
  }
  const parts = [
    pulled > 0 ? `pulled ${pulled} pack(s) (${mb(pulledBytes)} MB, ${landed} new results)` : "",
    pushed > 0 ? `pushed ${pushed} pack(s) (${mb(pushedBytes)} MB)` : "",
    rejected > 0 ? `${rejected} rejected` : "",
    failures.length > 0 ? `${failures.length} request(s) failed (${failures[0]}); the next round retries` : "",
  ].filter(Boolean);
  if (parts.length > 0) say(`[remote] shared spec results: ${parts.join("; ")}\n`);
  return { ledger: { imported, published, fresh }, pulled, pulledBytes, pushed, pushedBytes, rejected };
}
