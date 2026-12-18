import { randomUUID } from "node:crypto";
import { localProposal, offlineProposal, proposalRequest } from "../../vibestack/src/propose.ts";
import { compareEdit, current, projectAction, requestContext, reviewBase, safeReview } from "../../vibestack/src/review-change.ts";
import { short } from "../../vibestack/src/util.ts";
import { applyReviewed, rebaseReview, rejectReview, reviewAvailable } from "../gen/outline.ts";

export interface Submission {
  file: string;
  base: string;
  id: string;
  words: string;
  reply: string;
  model: string;
  components: string;
  consent?: boolean;
}

type Base = ReturnType<typeof reviewBase>;
type Edit = Awaited<ReturnType<typeof compareEdit>>;
type Reply = ReturnType<typeof offlineProposal>;
type Input = { words: string; components: string[]; reply: Reply };
type Ticket = { base: Base; edit: Edit; input: Input };
export type Decision = { ticket: string; action: "reject" | "rebase" } |
  { ticket: string; action: "apply"; confirmed: boolean; confirmation: string };
export type Comparison = {
  review: Edit["comparison"]; ticket: string; confirmation: string; base: string; conflict: boolean;
};
export type Reading = { request: string; dictionary: string } | Comparison |
  { projection: Awaited<ReturnType<typeof projectAction>> } | { applied: boolean };

const submission = (body: unknown): body is Submission => !!body && typeof body === "object"
  && (!("consent" in body) || typeof body.consent === "boolean")
  && ["file", "base", "id", "words", "reply", "model", "components"].every((k) =>
    Object.hasOwn(body, k) && typeof (body as Record<string, unknown>)[k] === "string");

const decision = (body: unknown): body is Decision => !!body && typeof body === "object"
  && "ticket" in body && typeof body.ticket === "string" && "action" in body
  && (body.action === "reject" || body.action === "rebase" || (body.action === "apply"
    && "confirmed" in body && typeof body.confirmed === "boolean"
    && "confirmation" in body && typeof body.confirmation === "string"));

// spec/outline.md, "Story: Review a proposed rule"
export function proposals(root: string) {
  const pending = new Map<string, Ticket>();
  let applied = false;
  const refused = (): never => { throw new Error("Invalid or stale proposal. Check the saved rule, remove sensitive input and prepare a new request."); };

  function reading(ticket: string, { base, edit }: Ticket, conflict: boolean): Comparison {
    return { ticket, review: edit.comparison, confirmation: edit.confirmation, base: short(base.source), conflict };
  }

  async function compare(base: Base, input: Input, signal: AbortSignal) {
    const edit = await compareEdit(base, await requestContext(base, input.words, input.components), input.reply);
    const conflict = !current(base);
    if (signal.aborted) return refused();
    const ticket = randomUUID();
    const value = { base, input, edit };
    if (pending.size >= 8) pending.delete(pending.keys().next().value!);
    pending.set(ticket, value);
    return reading(ticket, value, conflict);
  }

  async function inspect(body: unknown, signal: AbortSignal): Promise<Reading> {
    if (!submission(body)) return refused();
    const { file, id, words, model, reply, consent } = body;
    const base = reviewBase(root, file, id);
    if (short(base.source) !== body.base) return refused();
    if (base.action.version === 2) {
      if (words || reply || model || body.components) return refused();
      const projection = await projectAction(base);
      safeReview(projection);
      if (!current(base)) return refused();
      return { projection };
    }
    if (!reviewAvailable(true, !!words.trim(), !!reply, !!model) || (model && !consent)) return refused();
    const components = body.components ? body.components.split(",").map((s) => s.trim()) : [];
    const ctx = await requestContext(base, words, components);
    const dictionary = safeReview(proposalRequest(ctx));
    if (!reply && !model) return { request: ctx.request, dictionary };
    const response = model ? await localProposal(ctx, model, 11434, signal) : offlineProposal(ctx, reply);
    return compare(base, { words, components, reply: response }, signal);
  }

  async function decide(body: unknown, writable: boolean, signal: AbortSignal): Promise<Reading> {
    if (!decision(body)) return refused();
    const value = pending.get(body.ticket);
    if (!value || signal.aborted) return refused();
    const { base, input, edit } = value;
    if (body.action === "reject" && rejectReview(true)) {
      pending.delete(body.ticket);
      return { applied: false };
    }
    const matches = current(base);
    const author = base.action.version === 1;
    if (body.action === "rebase" && rebaseReview(matches, author)) {
      const result = await compare(reviewBase(root, base.saved.file, base.saved.id), input, signal);
      pending.delete(body.ticket);
      return result;
    }
    if (body.action !== "apply") return refused();
    if (!matches) return reading(body.ticket, value, true);
    const complete = !edit.comparison.open.length && edit.comparison.changedWitnesses.length > 0;
    if (!writable || !applyReviewed(matches, author, complete, body.confirmed) || !edit.apply(body.confirmation)) {
      if (!current(base)) return reading(body.ticket, value, true);
      return refused();
    }
    pending.delete(body.ticket);
    applied = true;
    return { applied: true };
  }

  function takeApplied() {
    const changed = applied;
    applied = false;
    return changed;
  }

  return { inspect, decide, takeApplied };
}
