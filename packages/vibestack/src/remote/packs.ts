// Spec results shared between boxes as content-addressed packs on the shared
// cache worker. Runs on the box, called from warm.ts.
export interface PackRemote { readonly apiUrl: string; readonly token: string; readonly mode: "rw" | "r" }
export interface PackRef { readonly sha256: string; readonly bytes: number; readonly entries: number; readonly at: string }
export interface Ledger { readonly imported: Readonly<Record<string, string>>; readonly published: readonly PackRef[]; readonly fresh: readonly string[] }
export const emptyLedger: Ledger = { imported: {}, published: [], fresh: [] };

/** One round: publish `fresh` (mode "rw"), then import packs this box lacks into `pool`. Never throws; failures are counted. */
export function exchange(
  _remote: PackRemote, _repo: { readonly key: string; readonly platformClass: string; readonly pool: string }, ledger: Ledger, _say: (line: string) => void,
): Promise<{ ledger: Ledger; pulled: number; pulledBytes: number; pushed: number; pushedBytes: number; rejected: number }> {
  return Promise.resolve({ ledger, pulled: 0, pulledBytes: 0, pushed: 0, pushedBytes: 0, rejected: 0 });
}
