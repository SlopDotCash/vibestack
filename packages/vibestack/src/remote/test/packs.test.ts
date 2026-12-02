import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { gzipSync, zstdCompressSync } from "node:zlib";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { fetch as worker, type CacheBucket, type CacheEnvironment } from "../../remote-cache.ts";
import { admit, emptyLedger, exchange, pack, slotKey, slotOf, unpack, type Ledger, type PackRemote } from "../packs.ts";

const TOKENS = { read: "reader-".padEnd(48, "r"), write: "writer-".padEnd(48, "w"), box: "boxer-".padEnd(48, "b") };
const dirs: string[] = [];
const boatId = process.env.BOAT_ID;
afterEach(() => {
  for (const dir of dirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
  if (boatId === undefined) delete process.env.BOAT_ID;
  else process.env.BOAT_ID = boatId;
});

const temp = () => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vs-packs-")); dirs.push(dir); return dir; };
const sha256 = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const why = (stage: string, parts: unknown = { code: "c" }) => `${JSON.stringify({ stage, subject: "s", at: new Date().toISOString(), parts })}\n{"ok":true}`;

/** A spec entry file as cache.ts writes it: "<stage>-...-<24 hex>.json.zst" holding the why line and the value. */
function entry(stage = "prove"): { name: string; bytes: Buffer } {
  return { name: `${stage}-subject-${randomBytes(12).toString("hex")}.json.zst`, bytes: zstdCompressSync(why(stage)) };
}

/** Writes entries into <pool>/<slug>/ and returns them as "<slug>/<name>" items. */
function computed(pool: string, slug: string, count: number): string[] {
  fs.mkdirSync(path.join(pool, slug), { recursive: true });
  return Array.from({ length: count }, () => {
    const { name, bytes } = entry();
    fs.writeFileSync(path.join(pool, slug, name), bytes);
    return `${slug}/${name}`;
  });
}

const held = (pool: string, items: readonly string[]) => items.filter((item) => fs.existsSync(path.join(pool, item)));
const idFor = (slot: number, not?: string) => Array.from({ length: 400 }, (_, i) => `bx_${i}`).find((id) => slotOf(id) === slot && id !== not)!;

const cache = { url: "", log: [] as string[], objects: new Map<string, Uint8Array>(), server: null as http.Server | null };

beforeAll(async () => {
  Object.assign(globalThis, {
    FixedLengthStream: class {
      readonly readable: ReadableStream<Uint8Array>;
      readonly writable: WritableStream<Uint8Array>;
      constructor() { const pipe = new TransformStream<Uint8Array, Uint8Array>(); this.readable = pipe.readable; this.writable = pipe.writable; }
    },
  });
  const meta = new Map<string, Record<string, string>>();
  const artifact = (key: string) => {
    const bytes = cache.objects.get(key);
    return bytes ? { size: bytes.length, httpEtag: `"${key}"`, customMetadata: meta.get(key) ?? {} } : null;
  };
  const bucket: CacheBucket = {
    head: (key) => Promise.resolve(artifact(key)),
    get: (key) => { const found = artifact(key); return Promise.resolve(found && { ...found, body: new Blob([new Uint8Array(cache.objects.get(key)!)]).stream() }); },
    put: async (key, body, options) => {
      cache.objects.set(key, body instanceof Uint8Array ? body : await new Response(body).bytes());
      meta.set(key, options.customMetadata);
      return artifact(key);
    },
  };
  const env: CacheEnvironment = { CACHE_BUCKET: bucket, CACHE_READ_TOKEN: TOKENS.read, CACHE_WRITE_TOKEN: TOKENS.write, CACHE_BOX_TOKEN: TOKENS.box };
  cache.server = http.createServer((req, res) => {
    cache.log.push(`${req.method} ${req.url}`);
    const headers = new Headers(Object.entries(req.headers).flatMap(([name, value]) => value === undefined ? [] : [[name, String(value)] as [string, string]]));
    const body = req.method === "GET" || req.method === "HEAD" ? undefined : Readable.toWeb(req) as unknown as ReadableStream<Uint8Array>;
    void worker(new Request(`http://127.0.0.1${req.url}`, { method: req.method, headers, ...body ? { body, duplex: "half" } : {} }), env).then(async (response) => {
      res.writeHead(response.status, Object.fromEntries(response.headers));
      if (response.body) for await (const chunk of response.body) res.write(chunk);
      res.end();
    });
  });
  await new Promise<void>((resolve) => cache.server!.listen(0, "127.0.0.1", resolve));
  cache.url = `http://127.0.0.1:${(cache.server.address() as { port: number }).port}`;
});
afterAll(async () => {
  cache.server?.closeAllConnections();
  await new Promise((resolve) => cache.server?.close(resolve));
});

const remote = (mode: PackRemote["mode"] = "rw"): PackRemote => ({ apiUrl: cache.url, token: TOKENS.box, mode });
const put = async (hash: string, bytes: Uint8Array) => {
  const response = await fetch(`${cache.url}/v8/artifacts/${hash}`, { method: "PUT", headers: { Authorization: `Bearer ${TOKENS.box}` }, body: new Uint8Array(bytes) });
  expect(response.status).toBe(200);
};

/** One box: a pool, a ledger, and the id that picks its slot. */
function box(id: string, repo = `repo-${randomBytes(4).toString("hex")}`) {
  const pool = temp();
  const lines: string[] = [];
  let ledger: Ledger = emptyLedger;
  return {
    pool, lines, repo,
    get ledger() { return ledger; },
    async exchange(fresh: readonly string[] = [], mode: PackRemote["mode"] = "rw") {
      process.env.BOAT_ID = id;
      const result = await exchange(remote(mode), { key: repo, platformClass: "linux-x64-test", pool }, { ...ledger, fresh: [...ledger.fresh, ...fresh] }, (line) => lines.push(line));
      ledger = result.ledger;
      return result;
    },
  };
}

describe("packs", () => {
  it("round-trips entries through the archive format and refuses anything else", () => {
    const entries = [{ name: ".spec-cache/a", bytes: Buffer.from("one") }, { name: ".spec-cache~formal/b", bytes: Buffer.alloc(0) }, { name: "ünï/c", bytes: randomBytes(70_000) }];
    const bytes = pack(entries);
    expect(unpack(bytes).map(({ name, bytes }) => [name, Buffer.from(bytes).toString("hex")])).toEqual(entries.map(({ name, bytes }) => [name, bytes.toString("hex")]));
    expect(unpack(pack([]))).toEqual([]);
    for (const broken of [bytes.subarray(0, bytes.length - 1), Buffer.concat([Buffer.from("vspack2"), bytes.subarray(7)]), Buffer.concat([bytes, Buffer.from([0, 0])])])
      expect(() => unpack(broken)).toThrow();
  });

  it("admits only well-formed spec results", () => {
    const good = entry("traces");
    expect(admit(good.name, good.bytes)).toBe(true);
    expect(admit(good.name.replace(".zst", ".gz"), gzipSync(why("traces")))).toBe(true);
    const rejected: [string, string, Uint8Array][] = [
      ["a name outside the entry pattern", "traces-subject-abc.json.zst", good.bytes],
      ["a temporary file", `${good.name}.tmp`, good.bytes],
      ["a path", `../${good.name}`, good.bytes],
      ["bytes that do not decompress", good.name, Buffer.from("not zstd")],
      ["gzip bytes under a .zst name", good.name, gzipSync(why("traces"))],
      ["another stage", good.name, zstdCompressSync(why("prove"))],
      ["no parts", good.name, zstdCompressSync(`${JSON.stringify({ stage: "traces", subject: "s" })}\n{}`)],
      ["parts that are not an object", good.name, zstdCompressSync(why("traces", ["code"]))],
      ["a first line that is not JSON", good.name, zstdCompressSync("stage: traces\n{}")],
    ];
    expect(rejected.filter(([, name, bytes]) => admit(name, bytes)).map(([what]) => what)).toEqual([]);
  });

  it("one box publishes what it computed and another box imports every entry, once", async () => {
    const a = box(idFor(3));
    const b = box(idFor(9), a.repo);
    const items = [...computed(a.pool, ".spec-cache", 5), ...computed(a.pool, "packages~app~.spec-cache~formal", 3)];
    const published = await a.exchange(items);
    expect(published).toMatchObject({ pushed: 1, pulled: 0, rejected: 0 });
    expect(a.ledger.fresh).toEqual([]);
    expect(a.ledger.published.map((ref) => ref.entries)).toEqual([8]);
    expect([...cache.objects.keys()].filter((key) => key.endsWith(a.ledger.published[0]!.sha256) || key.endsWith(slotKey(a.repo, "linux-x64-test", 3))).sort())
      .toEqual([`lalalune/vibestack/box/${a.ledger.published[0]!.sha256}`, `lalalune/vibestack/box/${slotKey(a.repo, "linux-x64-test", 3)}`].sort());

    const imported = await b.exchange();
    expect(imported).toMatchObject({ pulled: 1, pushed: 0, rejected: 0, pulledBytes: a.ledger.published[0]!.bytes });
    expect(held(b.pool, items)).toEqual(items);
    for (const item of items) expect(fs.readFileSync(path.join(b.pool, item))).toEqual(fs.readFileSync(path.join(a.pool, item)));
    expect(Object.keys(b.ledger.imported)).toEqual([a.ledger.published[0]!.sha256]);
    expect(b.lines).toEqual([expect.stringMatching(/^\[remote\] shared spec results: pulled 1 pack\(s\) \(.* MB, 8 new results\)\n$/)]);
    expect(fs.readdirSync(b.pool).sort()).toEqual([".spec-cache", "packages~app~.spec-cache~formal"]);

    const before = cache.log.length;
    expect(await b.exchange()).toMatchObject({ pulled: 0, pushed: 0 });
    expect(cache.log.slice(before)).toEqual(["POST /v8/artifacts?slug=vibestack", `GET /v8/artifacts/${slotKey(a.repo, "linux-x64-test", 3)}?slug=vibestack`]);
    expect(await a.exchange()).toMatchObject({ pulled: 0, pushed: 0 });
  });

  it("rejects a pack whose bytes do not match its key and drops a bad entry while the others land", async () => {
    const reader = box(idFor(5));
    const good = [entry(), entry("tests")];
    const corrupt = { ...entry(), bytes: Buffer.from("corrupt") };
    const wrongStage = { ...entry("tests"), bytes: zstdCompressSync(why("prove")) };
    const mixed = pack([...good, corrupt, wrongStage].map(({ name, bytes }) => ({ name: `.spec-cache/${name}`, bytes })));
    const forged = pack([entry()].map(({ name, bytes }) => ({ name: `.spec-cache/${name}`, bytes })));
    const forgedKey = sha256(pack([entry()].map(({ name, bytes }) => ({ name: `.spec-cache/${name}`, bytes }))));
    const escaping = pack([{ name: `../${entry().name}`, bytes: entry().bytes }]);
    await put(sha256(mixed), mixed);
    await put(forgedKey, forged);
    await put(sha256(escaping), escaping);
    const at = new Date().toISOString();
    const refs = [[sha256(mixed), mixed], [forgedKey, forged], [sha256(escaping), escaping]].map(([sha, bytes]) => ({ sha256: sha as string, bytes: (bytes as Buffer).length, entries: 1, at }));
    await put(slotKey(reader.repo, "linux-x64-test", 12), Buffer.from(JSON.stringify({ v: 1, packs: refs })));

    const result = await reader.exchange();
    expect(result).toMatchObject({ pulled: 2, rejected: 1 + 2 + 1 });
    expect(held(reader.pool, good.map(({ name }) => `.spec-cache/${name}`))).toHaveLength(2);
    expect(fs.readdirSync(path.join(reader.pool, ".spec-cache")).sort()).toEqual(good.map(({ name }) => name).sort());
    expect(fs.readdirSync(reader.pool)).toEqual([".spec-cache"]);
    expect(Object.keys(reader.ledger.imported).sort()).toEqual(refs.map((ref) => ref.sha256).sort());
    expect(reader.lines).toEqual([expect.stringContaining("4 rejected")]);
  });

  it("two boxes that publish to one slot at once lose nothing once each publishes again", async () => {
    const id = idFor(7);
    const a = box(id);
    const b = box(id, a.repo);
    const c = box(idFor(1), a.repo);
    const first = [computed(a.pool, ".spec-cache", 3), computed(b.pool, ".spec-cache", 3)];
    await Promise.all([a.exchange(first[0]), b.exchange(first[1])]);
    const second = [computed(a.pool, ".spec-cache", 2), computed(b.pool, ".spec-cache", 2)];
    await a.exchange(second[0]);
    await b.exchange(second[1]);
    await c.exchange();
    const everything = [...first, ...second].flat();
    expect(held(c.pool, everything)).toEqual(everything);
  });

  it("a read-only box imports and never writes", async () => {
    const a = box(idFor(2));
    const reader = box(idFor(4), a.repo);
    const shared = computed(a.pool, ".spec-cache", 2);
    await a.exchange(shared);
    const own = computed(reader.pool, ".spec-cache", 2);
    const before = cache.log.length;
    const result = await reader.exchange(own, "r");
    expect(result).toMatchObject({ pulled: 1, pushed: 0, pushedBytes: 0 });
    expect(cache.log.slice(before).filter((line) => !line.startsWith("GET") && !line.startsWith("POST /v8/artifacts?"))).toEqual([]);
    expect(held(reader.pool, shared)).toEqual(shared);
    expect(reader.ledger).toMatchObject({ fresh: own, published: [] });
  });
});
