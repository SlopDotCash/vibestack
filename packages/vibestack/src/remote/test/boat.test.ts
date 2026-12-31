import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { boatProvider, boatTypesToTry, imagesFull, nextStart, parseBoatLimits } from "../boat.ts";
import { fakeTools, registerCleanup } from "./helpers.ts";

registerCleanup();

/** `boat limits --json` on the $20/month plan, trimmed to the fields the parser reads and their neighbours. */
const limits = {
  accessTier: "standard", accountPlan: "user", activeSandboxPlanKey: "box_20", activeSandboxes: 1, canStart: true,
  creditBalanceHours: 553.27, creditBalanceSeconds: 1991784,
  currentLimits: { activeSandboxes: 100, creationRatePerMinute: 12, creationRequestsPerDay: 200, creationRequestsPerHour: 60 },
  machineTypes: [
    { available: true, reason: null, type: "small" },
    { available: true, reason: null, type: "default" },
    { available: true, reason: null, type: "large" },
    { available: false, reason: "needs the $100/month plan or higher", type: "xlarge" },
  ],
  maxActiveSandboxes: 100, plan: null, planIncluded: { periodEnd: "2027-01-01T18:20:58.000Z", vmHours: 555.56, vmHoursRemaining: 553.27 },
  planName: null, sandboxPlanKey: "box_20", trialLimits: { activeSandboxes: 2 },
};

describe("boat plan", () => {
  it("knows a free start from one that costs or fails, and a full image allowance from one with room", () => {
    const full = { window: "minute", freesAt: "2026-12-31T10:00:30.000Z" };
    expect([{ nextStartDollars: 0 }, {}, undefined, { nextStartDollars: 0.03, startWindowFull: full }, { nextStartDollars: null, startWindowFull: null }].map(nextStart))
      .toEqual(["free", "free", "free", { freesAt: Date.parse(full.freesAt), dollars: 0.03 }, { freesAt: null, dollars: null }]);
    expect([{ namedAllowance: { used: 10, included: 10 } }, { namedAllowance: { used: 9, included: 10 } }, {}].map(imagesFull)).toEqual([10, null, null]);
  });

  it("waits for a start the plan includes instead of paying for one, gives up when none frees soon, pays when told to, and saves no image past the allowance", async () => {
    const { cache, bin, script } = fakeTools();
    script("ssh", "exit 0");
    script("boat", `echo "$1" >> "${bin}/calls"; [ "$1" != new ] || echo "$*" >> "${bin}/new"
case "$1" in
  limits) if [ $(($(date +%s) * 1000)) -ge $(cat "${bin}/free-at") ]; then echo '{"nextStartDollars":0}'; else echo '{"nextStartDollars":0.03,"startWindowFull":{"freesAt":"'$(cat "${bin}/free-iso")'"}}'; fi ;;
  snapshots) echo '{"named":[],"namedAllowance":{"used":10,"included":10}}' ;;
  list) echo '[]' ;;
  new) echo '{"event":"ready","sandbox":{"id":"bx_1"}}' ;;
  info) echo '{"sandbox":{"id":"bx_1","state":"running","type":"large","sshEndpoint":"box.test:22"}}' ;;
esac`);
    const freesIn = (ms: number) => {
      const at = Date.now() + ms;
      fs.writeFileSync(path.join(bin, "free-at"), String(at));
      fs.writeFileSync(path.join(bin, "free-iso"), new Date(at).toISOString());
    };
    const calls = () => fs.readFileSync(path.join(bin, "calls"), "utf8").trim().split("\n");
    const want = (key: string) => ({ worktree: { path: `/${key}`, gitDir: "/w/.git", commonDir: "/w/.git", repoKey: "r", key, origin: null }, memoryBytes: 1024 ** 3, cpus: 2, pinned: null });
    vi.stubEnv("XDG_CACHE_HOME", cache);
    vi.stubEnv("XDG_CONFIG_HOME", cache);
    vi.stubEnv("PATH", `${bin}:${process.env.PATH}`);
    try {
      const provider = boatProvider("boat", { kind: "boat" });
      const started = Date.now();
      freesIn(3000);
      const box = await provider.acquire(want("k1"));
      expect([box.name, Date.now() - started >= 2000]).toEqual(["bx_1", true]);
      freesIn(3_600_000);
      await expect(provider.acquire(want("k2"))).rejects.toThrow(/included sandbox starts are used up until .*; one now costs \$0\.03/);
      expect(calls().filter((call) => call === "new")).toHaveLength(1);
      expect((await boatProvider("boat", { kind: "boat", paidExtras: true, environment: "bare" }).acquire(want("k3"))).name).toBe("bx_1");
      expect(fs.readFileSync(path.join(bin, "new"), "utf8").trim().split("\n").map((line) => line.includes("--environment bare"))).toEqual([false, true]);
      await expect(provider.images!.save(box, "vs-r-2")).rejects.toThrow("all 10 saved images the boat plan includes are used");
      expect(calls()).not.toContain("snapshot");
    } finally {
      vi.unstubAllEnvs();
    }
  }, 60_000);

  it("reads the plan, its machine types and its limits from boat limits --json", () => {
    expect(parseBoatLimits(limits)).toEqual({ plan: "box_20", available: ["small", "default", "large"], remainingHours: 553.27, activeSandboxes: 1, maxActiveSandboxes: 100 });
    expect(parseBoatLimits(JSON.parse(JSON.stringify({ ...limits, maxActiveSandboxes: undefined, creditBalanceHours: undefined })))).toMatchObject({ remainingHours: 553.27, maxActiveSandboxes: 100 });
  });

  it("assumes every type when boat cannot say", () => {
    expect(parseBoatLimits(undefined)).toEqual({ plan: null, available: ["small", "default", "large", "xlarge"], remainingHours: null, activeSandboxes: null, maxActiveSandboxes: null });
  });

  it("steps down from the preferred type, capped by the plan, to default", () => {
    const all = ["small", "default", "large", "xlarge"] as const;
    expect(boatTypesToTry("xlarge", all)).toEqual(["xlarge", "large", "default"]);
    expect(boatTypesToTry("xlarge", ["small", "default", "large"])).toEqual(["large", "default"]);
    expect(boatTypesToTry("large", ["small", "default"])).toEqual(["default"]);
    expect(boatTypesToTry("default", all)).toEqual(["default"]);
    expect(boatTypesToTry("small", all)).toEqual(["small"]);
    expect(boatTypesToTry("large", ["small"])).toEqual(["small"]);
    expect(boatTypesToTry("xlarge", ["default", "xlarge"])).toEqual(["xlarge", "default"]);
    expect(boatTypesToTry("large", [])).toEqual(["large", "default"]);
  });
});
