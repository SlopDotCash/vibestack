// A directory lock for processes on one machine: the holder's pid is written
// before the lock becomes visible (atomic rename), and a lock whose holder is
// gone, or that is older than `staleMs`, is taken over.
import fs from "node:fs";
import path from "node:path";

const holderAlive = (pid: number) => { try { process.kill(pid, 0); return true; } catch { return false; } };

export async function withLock<T>(lock: string, body: () => T | Promise<T>, staleMs = 60 * 60_000): Promise<T> {
  fs.mkdirSync(path.dirname(lock), { recursive: true });
  for (;;) {
    const scratch = `${lock}.${process.pid}.${Math.random().toString(36).slice(2, 8)}`;
    fs.mkdirSync(scratch);
    fs.writeFileSync(path.join(scratch, "pid"), String(process.pid));
    try {
      fs.renameSync(scratch, lock);
      break;
    } catch {
      fs.rmSync(scratch, { recursive: true, force: true });
      let holder: number, age: number;
      try {
        holder = Number(fs.readFileSync(path.join(lock, "pid"), "utf8"));
        age = Date.now() - fs.statSync(lock).mtimeMs;
      } catch { continue; }
      if (!holderAlive(holder) || age > staleMs) fs.rmSync(lock, { recursive: true, force: true });
      else await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  try { return await body(); } finally { fs.rmSync(lock, { recursive: true, force: true }); }
}
