import { proposalContext, reviewProposal, type ProposalReview } from "../../vibestack/src/proposal.ts";
import { localProposal, offlineProposal, proposalRequest } from "../../vibestack/src/propose.ts";
import { short } from "../../vibestack/src/util.ts";
import { reviewAvailable } from "../gen/outline.ts";
import { specTexts, type ProjectTree } from "./project.ts";

export interface Submission {
  file: string;
  base: string;
  id: string;
  words: string;
  reply: string;
  model: string;
  components: string;
}

export type Reading = { request: string; dictionary: string } | { review: ProposalReview };

const submission = (body: unknown): body is Submission => !!body && typeof body === "object"
  && ["file", "base", "id", "words", "reply", "model", "components"].every((k) =>
    Object.hasOwn(body, k) && typeof (body as Record<string, unknown>)[k] === "string");

export async function inspectProposal(tree: ProjectTree, body: unknown, signal?: AbortSignal): Promise<Reading> {
  if (!submission(body)) throw new Error("Expected a saved rule and proposal fields.");
  const { file, id, base, words, model, reply, components } = body;
  const texts = specTexts(tree.root);
  const source = Object.hasOwn(texts, file) ? texts[file] : undefined;
  if (!source || !reviewAvailable(short(source) === base, !!words.trim(), !!reply, !!model))
    throw new Error("Choose a current saved rule, enter a requirement and select at most one source.");
  const ctx = proposalContext(file, source, id, words.trimEnd(), components ? components.split(",").map((s) => s.trim()) : []);
  if (!reply && !model) return { request: ctx.request, dictionary: JSON.stringify(proposalRequest(ctx), null, 2) };
  const response = model ? await localProposal(ctx, model, 11434, signal) : offlineProposal(ctx, reply);
  const review = await reviewProposal(ctx, response.raw, response.origin);
  if (signal?.aborted || specTexts(tree.root)[file] !== source) throw new Error("Review interrupted or source changed. Start again with the saved rule.");
  return { review };
}
