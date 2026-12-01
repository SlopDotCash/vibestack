// The run session between the client and the box agent: one JSON object per
// line on the ssh session's stdin (ToBox) and stdout (FromBox). End of the
// client's stream cancels the run; it is the only signal that survives a
// SIGKILLed client. Shared by client.ts and box.ts, and nothing else.
import type { Requirements } from "./project.ts";

export type Sha = string;

export interface RunRequest {
  /** Digest of the agent files; must equal the box copy. */
  readonly agent: string;
  readonly repoKey: string;
  /** Names the box worktree's refs and state. */
  readonly key: string;
  /** Absolute worktree path, identical on the box when it can be. */
  readonly worktree: string;
  /** Command directory relative to the worktree ("" for the root). */
  readonly cwd: string;
  readonly origin: string | null;
  /** Used for the box's one seeding fetch from origin; never stored. */
  readonly originToken: string | null;
  readonly state: Sha;
  readonly head: Sha | null;
  readonly argv: readonly string[];
  readonly script: string | null;
  readonly env: Readonly<Record<string, string>>;
  readonly needs: Requirements;
}

export type Outcome = "exited" | "oom" | "cancelled" | "failed";

export interface RunRecord {
  readonly runId: string;
  readonly box: string;
  readonly worktree: string;
  readonly script: string | null;
  readonly argv: readonly string[];
  readonly outcome: Outcome;
  /** The command's own exit code; 137 for oom, 130 for cancelled. */
  readonly exitCode: number;
  readonly waitedMs: number;
  readonly setupMs: number;
  readonly durationMs: number;
  readonly limitBytes: number;
  readonly peakBytes: number;
  readonly boxMemoryBytes: number;
  readonly endedAt: string;
}

export type ToBox =
  | { readonly t: "start"; readonly run: RunRequest }
  /** A state is in the box's repository under `ref`, which the box deletes once applied. */
  | { readonly t: "pushed"; readonly state: Sha; readonly ref: string }
  | { readonly t: "signal"; readonly name: "SIGINT" | "SIGTERM" }
  | { readonly t: "stdin"; readonly data: string }
  | { readonly t: "stdin-end" };

export type Phase = "seeding" | "worktree" | "setup" | "provision" | "waiting";

export type FromBox =
  | { readonly t: "need"; readonly state: Sha; readonly repo: string }
  | { readonly t: "phase"; readonly phase: Phase; readonly detail: string }
  | { readonly t: "out" | "err"; readonly data: string }
  | { readonly t: "port"; readonly port: number; readonly open: boolean }
  | { readonly t: "synced"; readonly state: Sha }
  | { readonly t: "result"; readonly base: Sha; readonly result: Sha; readonly ref: string }
  | { readonly t: "exit"; readonly record: RunRecord }
  | { readonly t: "fatal"; readonly message: string };

export const encode = (frame: ToBox | FromBox): string => JSON.stringify(frame) + "\n";

const SHA = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/;
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isSha = (value: unknown): value is Sha => typeof value === "string" && SHA.test(value);

function parse(line: string): Record<string, unknown> {
  const value: unknown = JSON.parse(line);
  if (!isRecord(value) || typeof value.t !== "string") throw new Error(`not a frame: ${line.slice(0, 80)}`);
  return value;
}

export function decodeToBox(line: string): ToBox {
  const frame = parse(line);
  if (frame.t === "start" && isRecord(frame.run) && isSha(frame.run.state) && Array.isArray(frame.run.argv)) return frame as unknown as ToBox;
  if (frame.t === "pushed" && isSha(frame.state) && typeof frame.ref === "string" && /^refs\/vs\/[A-Za-z0-9._/-]+$/.test(frame.ref)) return { t: "pushed", state: frame.state, ref: frame.ref };
  if (frame.t === "stdin" && typeof frame.data === "string") return { t: "stdin", data: frame.data };
  if (frame.t === "stdin-end") return { t: "stdin-end" };
  if (frame.t === "signal" && (frame.name === "SIGINT" || frame.name === "SIGTERM")) return { t: "signal", name: frame.name };
  throw new Error(`unexpected frame from client: ${String(frame.t)}`);
}

const PHASES = new Set<string>(["seeding", "worktree", "setup", "provision", "waiting"]);

export function decodeFromBox(line: string): FromBox {
  const frame = parse(line);
  switch (frame.t) {
    case "need": if (isSha(frame.state) && typeof frame.repo === "string") return { t: "need", state: frame.state, repo: frame.repo }; break;
    case "phase": if (typeof frame.phase === "string" && PHASES.has(frame.phase) && typeof frame.detail === "string") return frame as unknown as FromBox; break;
    case "out": case "err": if (typeof frame.data === "string") return { t: frame.t, data: frame.data }; break;
    case "port": if (Number.isInteger(frame.port) && typeof frame.open === "boolean") return { t: "port", port: frame.port as number, open: frame.open }; break;
    case "synced": if (isSha(frame.state)) return { t: "synced", state: frame.state }; break;
    case "result": if (isSha(frame.base) && isSha(frame.result) && typeof frame.ref === "string") return { t: "result", base: frame.base, result: frame.result, ref: frame.ref }; break;
    case "exit": if (isRecord(frame.record) && Number.isInteger(frame.record.exitCode)) return frame as unknown as FromBox; break;
    case "fatal": if (typeof frame.message === "string") return { t: "fatal", message: frame.message }; break;
  }
  throw new Error(`unexpected frame from box: ${String(frame.t)}`);
}

/** Splits a byte stream into lines and hands each complete one to `onLine`. */
export function lineReader(onLine: (line: string) => void): (chunk: Buffer | string) => void {
  let pending = "";
  return (chunk) => {
    pending += chunk.toString();
    let newline = pending.indexOf("\n");
    while (newline >= 0) {
      const line = pending.slice(0, newline);
      pending = pending.slice(newline + 1);
      if (line.trim()) onLine(line);
      newline = pending.indexOf("\n");
    }
  };
}
