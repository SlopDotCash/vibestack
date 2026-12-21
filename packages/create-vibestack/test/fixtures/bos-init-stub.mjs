// A stand-in for everything.dev's `bos`, for tests (CREATE_VIBESTACK_BOS): checks it was called as create-vibestack
// calls `bos init`, then writes the recorded rc.51 shell (everything-dev-shell.json; refresh it with
// `pnpm --filter create-vibestack run fixtures:everything-dev`). BOS_STUB_MODE makes it misbehave:
//   fail       print a network error and exit 1
//   empty      exit 0 having written nothing, as bos init does when it would have prompted
//   hang       never exit
//   orphan     start a process that never exits (its pid appended to BOS_STUB_PIDS), then never exit
//   leave      start a process that never exits and keeps this one's output open (pid to BOS_STUB_PIDS), then exit 0
//   release    scaffold a bos.app.ts of release 3.0.0
//   drift      scaffold an api/src/index.ts the overlay cannot attach to
//   ships      scaffold a shell that already has vibestack.json
// BOS_STUB_LOG names a file each call's arguments are appended to, one JSON array a line.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { setInterval } from "node:timers";
import { URL } from "node:url";

const fixture = JSON.parse(fs.readFileSync(new URL("everything-dev-shell.json", import.meta.url), "utf8"));
const args = process.argv.slice(2);
if (process.env.BOS_STUB_LOG) fs.appendFileSync(process.env.BOS_STUB_LOG, `${JSON.stringify(args)}\n`);
if (process.env.BOS_NO_BANNER !== "1") {
  process.stderr.write("bos stub: BOS_NO_BANNER is not 1\n");
  process.exit(2);
}
const domain = args[args.indexOf("--domain") + 1];
const expected = fixture.args.map((arg) => (arg === "my-counter" ? domain : arg));
if (JSON.stringify(args) !== JSON.stringify(expected)) {
  process.stderr.write(`bos stub: unexpected arguments ${JSON.stringify(args)}\n`);
  process.exit(2);
}

const mode = process.env.BOS_STUB_MODE ?? "";
if (mode === "fail") {
  process.stdout.write("Resolving template from FastKV…\n");
  process.stderr.write("TypeError: fetch failed\n  cause: Error: getaddrinfo ENOTFOUND api.github.com\n");
  process.exit(1);
}
if (mode === "empty") process.exit(0);
if (mode === "leave" || mode === "orphan") {
  const file = process.env.BOS_STUB_PIDS;
  if (!file) throw Error("BOS_STUB_PIDS is required");
  const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: mode === "leave" ? "inherit" : "ignore" });
  if (!child.pid) throw Error("failed to start child");
  fs.writeFileSync(file + ".tmp", `${child.pid}\n`);
  fs.renameSync(file + ".tmp", file);
  if (mode === "leave") {
    child.unref();
    process.exit(0);
  }
}
if (mode === "hang" || mode === "orphan") setInterval(() => {}, 1000);
else {
  const shell = path.join(process.cwd(), args[args.indexOf("--directory") + 1]);
  const files = { ...fixture.files };
  for (const [rel, content] of Object.entries(files)) {
    files[rel] = rel === "bos.app.ts" || rel === "package.json" ? content.replaceAll('"my-counter"', JSON.stringify(domain)) : content;
  }
  if (mode === "release") files["bos.app.ts"] = files["bos.app.ts"].replace('release: "2.0.0-rc.51"', 'release: "3.0.0"');
  if (mode === "drift") files["api/src/index.ts"] = files["api/src/index.ts"].replace("return DatabaseLive(config);", "return makeDatabase(config);");
  if (mode === "ships") files["vibestack.json"] = "{}\n";
  for (const [rel, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(shell, rel)), { recursive: true });
    fs.writeFileSync(path.join(shell, rel), content);
  }
  process.stdout.write("  Next steps:\n    pnpm install\n");
}
