import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function writeTestFile(root: string, file: string, content: string): void {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, "utf8");
}

export function writeTestFiles(root: string, files: Record<string, string>): void {
  for (const [file, content] of Object.entries(files)) writeTestFile(root, file, content);
}

export function createTempTracker() {
  const dirs: string[] = [];
  return {
    makeTempDir(prefix: string): string {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
      dirs.push(dir);
      return dir;
    },
    cleanup(): void {
      while (dirs.length > 0) {
        fs.rmSync(dirs.pop()!, { recursive: true, force: true });
      }
    },
  };
}
