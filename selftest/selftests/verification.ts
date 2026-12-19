import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { crc32, gunzipSync, zstdDecompressSync } from "node:zlib";
import { LAST_COMPATIBLE } from "../../packages/vibestack/src/preflight.ts";

export const required = {
  "verify-check": ["check"],
  "target-ts": ["selftest:targets:ts"],
  "target-native": ["selftest:targets:native"],
  "target-web3": ["selftest:targets:web3"],
  "diff-fuzz-pr": ["selftest:diff-fuzz"],
} as const;
export const fallback = Object.values(required).flat().map((task) => task === "check" ? task : "//#" + task);
const options = ["--log-order=stream", "--concurrency=2", "--summarize"];
export const fallbackCommands = [
  ["build", "typecheck", "test", "test:browser", "@repo/app#test:deploy", ...options],
  ["check", "--only", ...options, "--", "--frozen"],
  ["//#lint:js", "//#lint:css", "//#analyze", ...options],
  [...fallback.filter((task) => task !== "check"), ...options],
];
const maxArchive = 256 * 1024 * 1024;
const maxFile = 32 * 1024 * 1024;
const receipt = /^(action|simulate)-[a-f0-9]{24}\.json\.(gz|zst)$/;
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const id = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value > 0;
const reject = (): never => { throw new Error("incomplete or invalid verification evidence"); };
export function checkReleaseTag(tag: string | undefined, pages: unknown): void {
  if (!tag || !/^v\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(tag)) throw new Error("missing or invalid release tag");
  if (tag === "v" + LAST_COMPATIBLE) throw new Error(tag + " is reserved for the last compatible release");
  if (!Array.isArray(pages) || !pages.length || !pages.every((page: unknown) => Array.isArray(page)
    && page.every((item: unknown) => record(item) && typeof item.tag_name === "string" && item.tag_name))) {
    throw new Error("cannot verify release history");
  }
  if (pages.some((page) => page.some((item: { tag_name: string }) => item.tag_name === tag))) {
    throw new Error(tag + " already has a release or draft. Use a new version.");
  }
}
export interface Source { repository: number; branch: string; sha: string }
interface Run { id: number; run_attempt: number }
export function trusted(source: Source, run: unknown): run is Run {
  return id(source.repository) && !!source.branch && /^[0-9a-f]{40}$/.test(source.sha)
    && record(run) && id(run.id) && id(run.run_attempt) && run.event === "push" && run.path === ".github/workflows/ci.yml"
    && run.status === "completed" && run.conclusion === "success"
    && run.head_sha === source.sha && run.head_branch === source.branch
    && record(run.repository) && run.repository.id === source.repository
    && record(run.head_repository) && run.head_repository.id === source.repository;
}
export const linuxSteps = [
  "Build and typecheck",
  "Check registered test files and cases",
  "Test tools, applications, browsers and deployment",
  "Verify passing journeys for every template and Studio story",
  "Check frozen specs",
  "Lint and analyze",
  "Test tools, documentation and all five examples",
  "Verify all targets and differential cases",
] as const;
export const splitJobs = [
  "verify-core", "verify-app-tests", "verify-static", "verify-tools-1", "verify-tools-2", "verify-tools-3",
  "examples-fullstack", "examples-everything-dev", "examples-rest",
  "selftest-a", "selftest-b", "selftest-c", "selftest-cli", "selftest-d", "selftest-e", "selftest-f", "selftest-rest",
  ...Object.keys(required),
];
export function verified(source: Source, run: unknown, page: unknown): boolean {
  if (source.branch !== "main" || !trusted(source, run) || !record(page) || !Array.isArray(page.jobs)
    || page.total_count !== page.jobs.length) return false;
  const jobs: unknown[] = page.jobs;
  const passed = (name: string, expected: readonly string[]) => {
    const found = jobs.filter((job) => record(job) && job.name === name);
    const job = found[0];
    if (found.length !== 1 || !record(job) || job.run_id !== run.id || job.run_attempt !== run.run_attempt ||
      job.head_sha !== source.sha || job.status !== "completed" || job.conclusion !== "success" || !Array.isArray(job.steps)) return false;
    const steps: unknown[] = job.steps;
    return expected.every((label) => {
      const matches = steps.filter((step) => record(step) && step.name === label);
      const step = matches[0];
      return matches.length === 1 && record(step) && step.status === "completed" && step.conclusion === "success";
    });
  };
  if (!passed("native-windows", ["Verify Swift on Windows", "Verify native targets on Windows"])) return false;
  if (jobs.some((job) => record(job) && job.name === "verify-linux")) return passed("verify-linux", linuxSteps);
  return splitJobs.every((name) => passed(name, [
    "Execute required verification",
    ...name === "verify-core" ? [linuxSteps[1]] : name === "verify-app-tests" ? [linuxSteps[3]] : [],
  ]));
}

interface Artifact { id: number; size_in_bytes: number; digest: string }
export function artifactOf(source: Source, run: unknown, page: unknown, shard: string): Artifact | undefined {
  if (!trusted(source, run) || !/^[1-4]$/.test(shard) || !record(page) || page.total_count !== 1 || !Array.isArray(page.artifacts) || page.artifacts.length !== 1) return;
  const artifact: unknown = page.artifacts[0];
  if (!record(artifact) || artifact.name !== "simulations-" + shard || artifact.expired !== false || !id(artifact.id)
    || !id(artifact.size_in_bytes) || artifact.size_in_bytes > maxArchive
    || typeof artifact.digest !== "string" || !/^sha256:[a-f0-9]{64}$/.test(artifact.digest)) return;
  const ref = artifact.workflow_run;
  if (!record(ref) || ref.id !== run.id || ref.repository_id !== source.repository || ref.head_repository_id !== source.repository
    || ref.head_sha !== source.sha || ref.head_branch !== source.branch) return;
  return { id: artifact.id, size_in_bytes: artifact.size_in_bytes, digest: artifact.digest };
}

interface Member {
  fileName: string;
  externalFileAttributes: number;
  uncompressedSize: number;
  compressedSize: number;
  crc32: number;
  generalPurposeBitFlag: number;
  compressionMethod: number;
  relativeOffsetOfLocalHeader: number;
}
interface Archive {
  entryCount: number;
  close(): void;
  eachEntry(): AsyncIterable<Member>;
  openReadStreamPromise(entry: Member): Promise<AsyncIterable<Uint8Array>>;
}
async function bounded(stream: AsyncIterable<Uint8Array>, max: number): Promise<Buffer> {
  const chunks: Uint8Array[] = [];
  let length = 0;
  for await (const chunk of stream) {
    length += chunk.byteLength;
    if (length > max) reject();
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, length);
}
function validReceipt(name: string, data: Buffer): number {
  const match = receipt.exec(name);
  if (!match || data.length > maxFile) return reject();
  const expand = match[2] === "gz" ? gunzipSync : zstdDecompressSync;
  const bytes = expand(data, { maxOutputLength: 128 * 1024 * 1024 });
  const end = bytes.indexOf(10);
  if (end < 0 || end > 1024 * 1024) return reject();
  const key: unknown = JSON.parse(bytes.subarray(0, end).toString("utf8"));
  const value: unknown = JSON.parse(bytes.subarray(end + 1).toString("utf8"));
  if (!record(key) || key.stage !== match[1] || !record(key.parts) || typeof key.subject !== "string"
    || !(record(value) || Array.isArray(value))) return reject();
  return bytes.length;
}

function publish(root: string, entries: Map<string, Buffer>): number {
  if (!entries.size) return 0;
  const cache = path.join(root, ".spec-cache");
  const stat = fs.lstatSync(cache, { throwIfNoEntry: false });
  if (stat && !stat.isDirectory()) return reject();
  if (!stat) fs.mkdirSync(cache);
  const stage = fs.mkdtempSync(path.join(cache, ".import-"));
  let count = 0;
  try {
    for (const [name, bytes] of entries) fs.writeFileSync(path.join(stage, name), bytes, { flag: "wx", mode: 0o600 });
    for (const name of entries.keys()) {
      const stem = path.basename(name, path.extname(name));
      if ([".gz", ".zst"].some((ext) => fs.lstatSync(path.join(cache, stem + ext), { throwIfNoEntry: false }))) continue;
      try { fs.linkSync(path.join(stage, name), path.join(cache, name)); count++; }
      catch (e) { if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e; }
    }
  } finally { fs.rmSync(stage, { recursive: true, force: true }); }
  return count;
}

export async function importArchive(root: string, artifact: Artifact, bytes: Buffer): Promise<number> {
  if (!id(artifact.id) || bytes.length > maxArchive || bytes.length !== artifact.size_in_bytes
    || "sha256:" + createHash("sha256").update(bytes).digest("hex") !== artifact.digest) return reject();
  const require = createRequire(import.meta.url);
  const zip = require("yauzl") as { fromBufferPromise(b: Buffer, options: { strictFileNames: true; validateEntrySizes: true }): Promise<Archive> };
  const archive = await zip.fromBufferPromise(bytes, { strictFileNames: true, validateEntrySizes: true });
  const seen = new Set<string>(), entries = new Map<string, Buffer>();
  let size = 0, expanded = 0;
  try {
    if (!id(archive.entryCount) || archive.entryCount > 4096) return reject();
    for await (const item of archive.eachEntry()) {
      const name = item.fileName, key = path.basename(name, path.extname(name));
      const mode = (item.externalFileAttributes >>> 16) & 0o170000;
      const offset = item.relativeOffsetOfLocalHeader;
      if (!receipt.test(name) || seen.has(key) || (mode !== 0 && mode !== 0o100000) || (item.externalFileAttributes & 16)
        || (item.generalPurposeBitFlag & 1) || ![0, 8].includes(item.compressionMethod)
        || !id(item.uncompressedSize) || item.uncompressedSize > maxFile || !id(item.compressedSize)
        || (size += item.uncompressedSize) > maxArchive || bytes.readUInt32LE(offset) !== 0x04034b50
        || bytes.readUInt16LE(offset + 26) !== Buffer.byteLength(name) || !bytes.subarray(offset + 30, offset + 30 + name.length).equals(Buffer.from(name))) return reject();
      seen.add(key);
      const body = await bounded(await archive.openReadStreamPromise(item), item.uncompressedSize);
      if (body.length !== item.uncompressedSize || crc32(body) !== item.crc32 || (expanded += validReceipt(name, body)) > 1024 ** 3) return reject();
      entries.set(name, body);
    }
    if (entries.size !== archive.entryCount) return reject();
  } finally { archive.close(); }
  return publish(root, entries);
}

export function importDirectory(root: string, source: string): number {
  if (!fs.lstatSync(source, { throwIfNoEntry: false })?.isDirectory()) return 0;
  const entries = new Map<string, Buffer>(), names = new Map<string, string>();
  let expanded = 0, size = 0;
  const visit = (dir: string) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, ent.name);
      if (dir === source && /^simulations-[1-4]$/.test(ent.name) && ent.isDirectory()) { visit(file); continue; }
      if (!receipt.test(ent.name) || !ent.isFile() || entries.size >= 4096) return reject();
      const stat = fs.lstatSync(file);
      if (!stat.isFile() || stat.size > maxFile || (size += stat.size) > maxArchive) return reject();
      const bytes = fs.readFileSync(file), stem = path.basename(ent.name, path.extname(ent.name));
      if ((expanded += validReceipt(ent.name, bytes)) > 1024 ** 3) return reject();
      if (names.has(stem) && (names.get(stem) !== ent.name || !entries.get(ent.name)?.equals(bytes))) return reject();
      entries.set(ent.name, bytes);
      names.set(stem, ent.name);
    }
  };
  visit(source);
  return publish(root, entries);
}

export function baseSource(repository: number, event: unknown): Source | undefined {
  if (!id(repository) || !record(event) || !record(event.pull_request) || !record(event.pull_request.base)) return;
  const base = event.pull_request.base;
  if (!record(base.repo) || base.repo.id !== repository || base.ref !== "main"
    || typeof base.sha !== "string" || !/^[a-f0-9]{40}$/.test(base.sha)) return;
  return { repository, branch: base.ref, sha: base.sha };
}

export function releaseSource(repository: number, env: NodeJS.ProcessEnv): Source | undefined {
  const sha = env.GITHUB_EVENT_NAME === "push" && env.GITHUB_REF_TYPE === "tag" ? env.GITHUB_SHA
    : env.GITHUB_EVENT_NAME === "workflow_dispatch" && env.GITHUB_REF === "refs/heads/main" ? env.RELEASE_COMMIT : undefined;
  return id(repository) && sha && /^[a-f0-9]{40}$/.test(sha) ? { repository, branch: "main", sha } : undefined;
}

async function receive(kind: "release" | "base") {
  const { GITHUB_EVENT_NAME, GITHUB_REPOSITORY, GITHUB_API_URL, GITHUB_REPOSITORY_ID, GITHUB_EVENT_PATH, SHARD, GH_TOKEN, GITHUB_OUTPUT } = process.env;
  if (!GH_TOKEN || !GITHUB_OUTPUT || !GITHUB_REPOSITORY || !/^[\w.-]+\/[\w.-]+$/.test(GITHUB_REPOSITORY)
    || GITHUB_API_URL !== "https://api.github.com" || !id(Number(GITHUB_REPOSITORY_ID))) return;
  const repository = Number(GITHUB_REPOSITORY_ID);
  const source = kind === "release"
    ? releaseSource(repository, process.env)
    : GITHUB_EVENT_NAME === "pull_request" && GITHUB_EVENT_PATH ? baseSource(repository, JSON.parse(fs.readFileSync(GITHUB_EVENT_PATH, "utf8"))) : undefined;
  if (!source) return;
  const api = GITHUB_API_URL + "/repos/" + GITHUB_REPOSITORY + "/actions/";
  const get = (route: string) => fetch(api + route, {
    headers: { Authorization: "Bearer " + GH_TOKEN, Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(12_000), redirect: "manual",
  });
  const json = async (route: string): Promise<unknown> => {
    const response = await get(route);
    if (response.status !== 200 || !response.body) return reject();
    return JSON.parse((await bounded(response.body, 8 * 1024 * 1024)).toString("utf8"));
  };
  const query = new URLSearchParams({ branch: source.branch, head_sha: source.sha, event: "push", per_page: "1" });
  const page = await json("workflows/ci.yml/runs?" + query.toString());
  if (!record(page) || !Array.isArray(page.workflow_runs)) return;
  const run: unknown = page.workflow_runs[0];
  if (!trusted(source, run)) return;
  if (kind === "release") {
    const jobs = await json("runs/" + run.id + "/attempts/" + run.run_attempt + "/jobs?per_page=100");
    if (verified(source, run, jobs)) fs.appendFileSync(GITHUB_OUTPUT, "verified=true\n");
    return;
  }
  if (!SHARD || !/^[1-4]$/.test(SHARD)) return;
  const artifacts = await json("runs/" + run.id + "/artifacts?name=simulations-" + SHARD + "&per_page=2");
  const artifact = artifactOf(source, run, artifacts, SHARD);
  if (!artifact) return;
  const location = await get("artifacts/" + artifact.id + "/zip");
  const url = location.headers.get("location");
  if (location.status !== 302 || !url || new URL(url).protocol !== "https:") return;
  const download = await fetch(url, { signal: AbortSignal.timeout(45_000), redirect: "error" });
  if (download.status !== 200 || !download.body) return;
  const count = await importArchive(process.cwd(), artifact, await bounded(download.body, artifact.size_in_bytes));
  if (count) {
    fs.appendFileSync(GITHUB_OUTPUT, "base-receipts=true\n");
    process.stdout.write("Imported " + count + " receipts from run " + run.id + " and artifact " + artifact.id + "\n");
  }
}

if (import.meta.main) {
  const mode = process.argv[2];
  if (mode === "release-tag") {
    checkReleaseTag(process.env.GITHUB_REF_NAME, JSON.parse(fs.readFileSync(0, "utf8")));
  } else if (mode === "fallback") {
    for (const args of fallbackCommands) {
      const result = spawnSync(process.execPath, ["packages/vibestack/src/spec.ts", "tasks", ...args], { stdio: "inherit" });
      if (result.status !== 0) {
        process.exitCode = result.status ?? 1;
        break;
      }
    }
  } else if (mode === "local") {
    process.stdout.write("Imported " + importDirectory(process.cwd(), process.env.SIMULATION_RECEIPTS!) + " simulation and typecheck receipts.\n");
  } else if (mode === "release" || mode === "base") {
    try { await receive(mode); }
    catch { process.stdout.write("No reusable verification evidence. Running ordinary checks.\n"); }
  } else throw new Error("expected release, release-tag, fallback, base or local");
}
