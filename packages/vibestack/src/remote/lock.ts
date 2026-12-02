// A directory lock for processes on one machine: the holder's pid and the
// machine's boot are written before the lock becomes visible (atomic rename),
// and the holder touches the lock while it lives, so only a lock whose holder
// is gone, that another boot left (a box that stopped, or the image a box was
// made from), or that nobody touched for `staleMs` (a reused pid), is taken
// over. One waiter at a time breaks a stale lock, deciding again once it alone
// may, so a lock another waiter has just taken over is never broken in its
// place. A lock is moved aside before it is removed: a rename onto the emptied
// directory would otherwise take the lock while it is half removed.
import fs from "node:fs";
import path from "node:path";

const holderAlive = (pid: number) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const BREAKER_STALE_MS = 10_000;
const VANISHED_MS = 5;
const CONTENDED = new Set(["ENOTEMPTY", "EEXIST"]);
const unique = (lock: string) => `${lock}.${process.pid}.${Math.random().toString(36).slice(2, 8)}`;
const read = (file: string) => { try { return fs.readFileSync(file, "utf8").trim(); } catch { return null; } };
/** This boot of the machine; "" where the kernel names none, so every lock there is this boot's. */
const BOOT = read("/proc/sys/kernel/random/boot_id") ?? "";

/** Marks a lock as held now: a waiter takes its lock with the time it last waited, not the time it began to. */
const touch = (dir: string) => { const at = new Date(); try { fs.utimesSync(dir, at, at); } catch { /* removed under us */ } };

function remove(lock: string) {
  const aside = `${unique(lock)}.gone`;
  try { fs.renameSync(lock, aside); } catch { return; }
  fs.rmSync(aside, { recursive: true, force: true });
}

function isStale(lock: string, staleMs: number): boolean | null {
  try {
    const holder = Number(fs.readFileSync(path.join(lock, "pid"), "utf8"));
    return (read(path.join(lock, "boot")) ?? BOOT) !== BOOT || !holderAlive(holder) || Date.now() - fs.statSync(lock).mtimeMs > staleMs;
  } catch { return null; }
}

/**
 * Takes `lock`, waiting for a live holder until `deadline` (epoch ms). False
 * when the deadline passed first. Throws when the lock can never be taken: its
 * directory is gone or its path is not a lock.
 */
async function acquire(lock: string, staleMs: number, deadline: number): Promise<boolean> {
  fs.mkdirSync(path.dirname(lock), { recursive: true });
  const scratch = unique(lock);
  fs.mkdirSync(scratch);
  fs.writeFileSync(path.join(scratch, "pid"), String(process.pid));
  fs.writeFileSync(path.join(scratch, "boot"), BOOT);
  let acquired = false;
  let waitMs = 25;
  try {
    for (;;) {
      try {
        touch(scratch);
        fs.renameSync(scratch, lock);
        acquired = true;
        return true;
      } catch (error) {
        if (!CONTENDED.has((error as NodeJS.ErrnoException).code ?? "")) throw error;
      }
      if (Date.now() >= deadline) return false;
      const stale = isStale(lock, staleMs);
      if (stale === null) {
        await sleep(VANISHED_MS);
        waitMs = 25;
        continue;
      }
      if (!stale) {
        await sleep(Math.min(waitMs, Math.max(1, deadline - Date.now())));
        waitMs = Math.min(250, waitMs * 2);
        continue;
      }
      const breaker = `${lock}.break`;
      try { fs.mkdirSync(breaker); } catch {
        try { if (Date.now() - fs.statSync(breaker).mtimeMs > BREAKER_STALE_MS) fs.rmdirSync(breaker); } catch { /* released meanwhile */ }
        await sleep(20);
        continue;
      }
      try {
        if (isStale(lock, staleMs)) remove(lock);
      } finally {
        fs.rmSync(breaker, { recursive: true, force: true });
      }
      waitMs = 25;
    }
  } finally {
    if (!acquired) fs.rmSync(scratch, { recursive: true, force: true });
  }
}

async function holding<T>(lock: string, staleMs: number, body: () => T | Promise<T>): Promise<T> {
  const heartbeat = setInterval(() => touch(lock), Math.max(10, staleMs / 4));
  heartbeat.unref();
  try { return await body(); } finally {
    clearInterval(heartbeat);
    remove(lock);
  }
}

export async function withLock<T>(lock: string, body: () => T | Promise<T>, staleMs = 60 * 60_000): Promise<T> {
  await acquire(lock, staleMs, Infinity);
  return holding(lock, staleMs, body);
}

/** withLock for a caller with a deadline (epoch ms): `missed` when a live holder kept the lock past it, and `body` never ran. */
export async function withLockBy<T, M>(lock: string, deadline: number, body: () => T | Promise<T>, missed: M, staleMs = 60 * 60_000): Promise<T | M> {
  return await acquire(lock, staleMs, deadline) ? holding(lock, staleMs, body) : missed;
}
