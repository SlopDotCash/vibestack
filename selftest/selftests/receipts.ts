import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { crc32, gzipSync, zstdCompressSync } from "node:zlib";
import { artifactOf, baseSource, checkReleaseTag, importArchive, importDirectory, linuxSteps, releaseSource, required, splitJobs, trusted, verified } from "./verification.ts";

const filename = "simulate-0123456789abcdef01234567.json.gz";
const value = JSON.stringify({ stage: "simulate", subject: "checkout", parts: { compiler: "fixture" } }) + "\n" + JSON.stringify({ result: { ok: true }, used: [] });
const body = gzipSync(value);
type Entry = { name?: string; mode?: number; bytes?: Buffer; size?: number; crc?: number };
function zip(entries: Entry[]) {
  const files: Buffer[] = [], directory: Buffer[] = [];
  let offset = 0;
  for (const { name = filename, mode = 0o100644, bytes = body, size = bytes.length, crc = crc32(bytes) } of entries) {
    const local = Buffer.alloc(30), center = Buffer.alloc(46);
    local.writeUInt32LE(0x04034b50);
    local.writeUInt16LE(20, 4);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(bytes.length, 18);
    local.writeUInt32LE(size, 22);
    local.writeUInt16LE(name.length, 26);
    center.writeUInt32LE(0x02014b50);
    center.writeUInt16LE(0x0314, 4);
    local.copy(center, 6, 4, 30);
    center.writeUInt32LE(mode * 65536, 38);
    center.writeUInt32LE(offset, 42);
    directory.push(center, Buffer.from(name));
    files.push(local, Buffer.from(name), bytes);
    offset += local.length + name.length + bytes.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(Buffer.concat(directory).length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...files, ...directory, end]);
}
const descriptor = (bytes: Buffer) => ({ id: 19, size_in_bytes: bytes.length, digest: "sha256:" + createHash("sha256").update(bytes).digest("hex") });

export async function verifyReceipts() {
  const tag = "v9.1.0";
  const previous = [{ tag_name: "v8.0.0" }];
  checkReleaseTag(tag, [previous]);
  checkReleaseTag(tag + "-rc.2", [previous]);
  assert.throws(() => checkReleaseTag("v0.5.0", [[]]), /last compatible/);
  for (const draft of [true, false]) {
    assert.throws(() => checkReleaseTag(tag, [previous, [{ tag_name: tag, draft }]]), /already has a release/);
  }
  for (const invalid of [undefined, {}, [], [null], [[{}]], [[{ tag_name: 4 }]]]) {
    assert.throws(() => checkReleaseTag(tag, invalid), /release history/);
  }
  const source = { repository: 39, branch: "main", sha: "d".repeat(40) };
  const retry = { GITHUB_EVENT_NAME: "workflow_dispatch", GITHUB_REF: "refs/heads/main", GITHUB_SHA: "a".repeat(40), RELEASE_COMMIT: source.sha };
  assert.deepEqual(releaseSource(39, retry), source);
  assert.deepEqual(releaseSource(39, { ...retry, GITHUB_EVENT_NAME: "push", GITHUB_REF_TYPE: "tag" }), { ...source, sha: retry.GITHUB_SHA });
  for (const wrong of [{ GITHUB_REF: "refs/heads/other" }, { GITHUB_EVENT_NAME: "pull_request" }, { GITHUB_EVENT_NAME: "push" },
    { RELEASE_COMMIT: "" }, { RELEASE_COMMIT: "v9.1.0" }]) assert.equal(releaseSource(39, { ...retry, ...wrong }), undefined);
  const repo = { id: source.repository };
  const base = { ref: source.branch, sha: source.sha, repo };
  assert.deepEqual(baseSource(39, { pull_request: { base } }), source);
  assert.equal(baseSource(13, { pull_request: { base } }), undefined);
  const run = {
    id: 41, run_attempt: 2, event: "push", head_branch: "main", head_sha: source.sha, path: ".github/workflows/ci.yml",
    status: "completed", conclusion: "success", repository: repo, head_repository: repo,
  };
  assert.ok(trusted(source, run));
  for (const wrong of [{ head_sha: "b".repeat(40) }, { status: "in_progress" }, { event: "pull_request" }, { repository: { id: 1 } },
    { head_repository: { id: 2 } }, { path: "other" }, { conclusion: "failure" }, { head_branch: "other" }, { id: 0 }]) {
    assert.ok(!trusted(source, { ...run, ...wrong }));
  }
  const success = { status: "completed", conclusion: "success" };
  const partial = ["verify-app-tests", ...Object.keys(required)].map((name) => ({
    name, ...success, run_id: run.id, run_attempt: run.run_attempt, head_sha: source.sha,
    steps: [{ name: "Execute required verification", ...success }],
  }));
  const accepts = (items: unknown[]) => verified(source, run, { total_count: items.length, jobs: items });
  assert.ok(!accepts(partial));
  const windows = { ...partial[0], name: "native-windows", steps: ["Verify Swift on Windows", "Verify native targets on Windows"].map((name) => ({ name, ...success })) };
  assert.ok(!accepts([...partial, windows]));
  const jobs = [...splitJobs.map((name) => {
    const steps = [...partial[0].steps];
    if (name === "verify-core") steps.push({ name: "Check registered test files and cases", ...success });
    if (name === "verify-app-tests") steps.push({ name: "Verify passing journeys for every template and Studio story", ...success });
    return { ...partial[0], name, steps };
  }), windows];
  assert.ok(accepts(jobs));
  const combined = [
    { ...jobs[0], name: "verify-linux", steps: linuxSteps.map((name) => ({ name, ...success })) },
    windows,
  ];
  assert.ok(accepts(combined));
  for (const suite of [combined, jobs]) {
    for (const job of suite) {
      const rest = suite.filter((item) => item !== job);
      assert.ok(!accepts(rest));
      assert.ok(!accepts([...suite, job]));
      for (const step of job.steps) {
        const others = job.steps.filter((item) => item !== step);
        for (const steps of [others, [...job.steps, step], [...others, { ...step, conclusion: "skipped" }], [...others, { ...step, conclusion: "failure" }]]) {
          assert.ok(!accepts([...rest, { ...job, steps }]));
        }
      }
      for (const changed of [{ run_id: 0 }, { run_id: 99 }, { run_attempt: 1 }, { head_sha: "wrong" }, { conclusion: "skipped" }, { steps: [] }]) {
        const invalid = [...rest, { ...job, ...changed }];
        assert.ok(!accepts(invalid));
        if (suite === combined) assert.ok(!accepts([...invalid, ...jobs.filter((item) => item !== windows)]));
      }
    }
  }
  const bytes = zip([{}]);
  const ref = { repository_id: repo.id, head_repository_id: repo.id, id: run.id, head_sha: source.sha, head_branch: source.branch };
  const artifact = { name: "simulations-2", ...descriptor(bytes), expired: false, workflow_run: ref };
  const identify = (item: unknown) => artifactOf(source, run, { total_count: 1, artifacts: [item] }, "2");
  assert.deepEqual(identify(artifact), descriptor(bytes));
  for (const wrong of [{ expired: true }, { name: "simulations-1" }, { size_in_bytes: 2 ** 30 }, { digest: null },
    { workflow_run: { ...ref, id: 2 } }, { workflow_run: { ...ref, head_repository_id: 12 } }]) assert.equal(identify({ ...artifact, ...wrong }), undefined);
  assert.equal(artifactOf(source, run, { total_count: 2, artifacts: [artifact, artifact] }, "2"), undefined);

  const root = fs.mkdtempSync(path.join(os.tmpdir(), "receipt-"));
  const cache = path.join(root, ".spec-cache");
  try {
    await assert.rejects(importArchive(root, { ...descriptor(bytes), digest: "sha256:" + "e".repeat(64) }, bytes));
    await assert.rejects(importArchive(root, descriptor(bytes), bytes.subarray(0, 120)));
    const zst = { name: filename.replace(".gz", ".zst"), bytes: zstdCompressSync(value) };
    for (const bad of [
      zip([{}, {}]), zip([{}, zst]), zip([{ mode: 0o120777 }]), zip([{ name: "../" + filename }]),
      zip([{}, { name: "/absolute" }]), zip([{ size: 2 ** 30 }]), zip([{ crc: 0 }]),
      zip([{ bytes: Buffer.from("invalid") }]), zip([{ bytes: gzipSync(value.replace("simulate", "action")) }]),
      bytes.subarray(0, bytes.length - 3),
    ]) {
      await assert.rejects(importArchive(root, descriptor(bad), bad));
      assert.equal(fs.existsSync(cache), false);
    }
    const outside = path.join(root, "outside");
    fs.mkdirSync(outside);
    fs.symlinkSync(outside, cache, "dir");
    await assert.rejects(importArchive(root, descriptor(bytes), bytes));
    assert.deepEqual(fs.readdirSync(outside), []);
    fs.unlinkSync(cache);
    assert.equal(await importArchive(root, descriptor(bytes), bytes), 1);
    assert.deepEqual(fs.readFileSync(path.join(cache, filename)), body);
    assert.equal(await importArchive(root, descriptor(bytes), bytes), 0);
    const other = zip([zst]);
    assert.equal(await importArchive(root, descriptor(other), other), 0);
    assert.deepEqual(fs.readdirSync(cache), [filename]);
    fs.unlinkSync(path.join(cache, filename));
    fs.writeFileSync(path.join(outside, zst.name), zst.bytes);
    assert.equal(importDirectory(root, outside), 1);
    assert.deepEqual(fs.readFileSync(path.join(cache, zst.name)), zst.bytes);
    fs.writeFileSync(path.join(outside, filename), body);
    assert.throws(() => importDirectory(root, outside));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}
