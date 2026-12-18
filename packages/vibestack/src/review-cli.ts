import fs from "node:fs";
import { parseArgs } from "node:util";
import { bounded, localProposal, offlineProposal, proposalRequest } from "./propose.ts";
import { MigrationRequired } from "./preflight.ts";
import { proposalData } from "./proposal.ts";
import { compareEdit, current, projectAction, requestContext, reviewBase, safeReview } from "./review-change.ts";

const result = (value: unknown, status = 0) => ({ status, output: safeReview(value) });
const declined = (decision: string, next: string) => result({ decision, accepted: false, written: false, next }, 1);
const conflict = () => declined("conflict", "Inspect the saved rule and run --rebase with your offline proposal. Review the fresh comparison before applying.");
const cancelled = () => result({ decision: "cancelled", accepted: false, written: false });
const invalid = () => declined("invalid", "Choose one saved rule and input mode. Check the owner, complete proposal, bindings and private values.");

export async function reviewCommand(args: string[], dir = ".", input: AsyncIterable<Uint8Array> = process.stdin, signal?: AbortSignal) {
  try {
    const { positionals, values, tokens } = parseArgs({ args, tokens: true, allowPositionals: true, options: {
      request: { type: "boolean" }, offline: { type: "string" }, local: { type: "string" }, port: { type: "string" },
      components: { type: "string" }, json: { type: "boolean" }, project: { type: "boolean" }, apply: { type: "string" },
      reject: { type: "boolean" }, cancel: { type: "boolean" }, rebase: { type: "boolean" },
    } });
    const options = tokens.filter((t) => t.kind === "option");
    const [file, id] = positionals;
    if (!file || !id || positionals.length !== 2 || new Set(options.map((o) => o.name)).size !== options.length
      || options.some((o) => o.value === "" || o.value?.startsWith("-"))
      || [values.request, values.offline, values.local, values.project, values.cancel, values.reject].filter(Boolean).length !== 1
      || values.port && !values.local || values.rebase && (!values.offline || values.apply)
      || values.apply && (!values.offline && !values.local || !/^[a-f0-9]{64}$/.test(values.apply))
      || values.components && (values.project || values.cancel || values.reject)) return invalid();
    if (values.cancel || signal?.aborted) return cancelled();
    if (values.reject) return result({ decision: "rejected", accepted: false, written: false });
    const base = reviewBase(dir, file, id);
    if (values.project) {
      const projection = await projectAction(base);
      return signal?.aborted ? cancelled() : !current(base) ? conflict() : result(projection, projection.matches ? 0 : 1);
    }
    const words = (await bounded(input, 32000)).trimEnd();
    const ctx = await requestContext(base, words, values.components?.split(","));
    const request = proposalRequest(ctx);
    safeReview(request);
    if (signal?.aborted) return cancelled();
    if (!current(base)) return conflict();
    if (values.request) return result({ ...request, revision: base.base });
    let reply;
    if (values.local) {
      try { reply = await localProposal(ctx, values.local, Number(values.port ?? 11434), signal); }
      catch { return signal?.aborted ? cancelled() : declined("unavailable", "Use --request to prepare an offline proposal."); }
    } else {
      const stat = fs.lstatSync(values.offline!);
      if (!stat.isFile() || stat.size > 65536) return invalid();
      const envelope = proposalData(await bounded(fs.createReadStream(values.offline!), 65536));
      if (!envelope || typeof envelope !== "object" || !("request" in envelope) || typeof envelope.request !== "string"
        || !/^[a-f0-9]{64}$/.test(envelope.request)) return invalid();
      if (envelope.request !== ctx.request && !values.rebase) return conflict();
      reply = offlineProposal(ctx, JSON.stringify({ ...envelope, request: ctx.request }));
    }
    if (signal?.aborted) return cancelled();
    const edit = await compareEdit(base, ctx, reply);
    if (signal?.aborted) return cancelled();
    if (!current(base)) return conflict();
    if (values.apply) {
      if (!edit.apply(values.apply)) return conflict();
      return result({ decision: "applied", accepted: false, written: true, confirmation: edit.confirmation,
        next: "Run check. Resolve outstanding contracts and proof obligations before sign-off." });
    }
    const ready = !edit.comparison.open.length && edit.comparison.changedWitnesses.length > 0;
    return result({ ...edit.comparison, written: false, rebased: !!values.rebase,
      confirmation: ready ? edit.confirmation : undefined,
      next: ready ? (values.rebase ? "Replace the offline request digest with the returned request, then inspect again."
        : "Review each changed meaning, then pass --apply with this confirmation.") : "Resolve the questions and show a changed example.",
    }, ready ? 0 : 1);
  } catch (error) {
    if (error instanceof MigrationRequired) return declined("unsupported", "Run vibestack preflight before applying changes.");
    return signal?.aborted ? cancelled() : invalid();
  }
}
