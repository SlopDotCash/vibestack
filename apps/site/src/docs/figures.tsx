import { useState, type ComponentType } from "react";
import { Button, cn, focusRing } from "@repo/ui";
import { StateCanvas } from "../StateCanvas.tsx";
import { formatCents, initialCursor, ORDER_SPEC, projectStudio, resetCursor, stepCursor } from "../studioData.ts";
import { lex, plainText, slugOf, type MarkedToken } from "./markdown.ts";
import { CodeBlock, Inlines } from "./Markdown.tsx";
import { DOC_PAGES, docPage, type DocFile } from "./pages.ts";
import { repositoryFileUrl, repositoryText } from "./repository.ts";
import { Steps, type Step } from "./Steps.tsx";

const ORDER = "examples/order";
const orderSpec = repositoryText(`${ORDER}/spec/index.md`);
const orderLock = repositoryText(`${ORDER}/spec/lock.json`);
const orderShell = repositoryText(`${ORDER}/src/app.vibe`);
const orderJourney = repositoryText(`${ORDER}/test/app.test.vibe`);
const STORY = "Story: Check out";
const RULE = "A payment never exceeds the balance";

function missing(what: string): never {
  throw new Error(`The docs figure lost its excerpt: ${what}`);
}

function lines(source: string, file: string, from: string, to: string): string {
  const all = source.split("\n");
  const start = all.findIndex((line) => line.includes(from));
  const end = all.findIndex((line, index) => index >= start && line.includes(to));
  if (start === -1 || end === -1) missing(`${file} from "${from}" to "${to}"`);
  const picked = all.slice(start, end + 1);
  const indent = Math.min(...picked.filter((line) => line.trim()).map((line) => /^ */.exec(line)?.[0].length ?? 0));
  return picked.map((line) => line.slice(indent)).join("\n");
}

const specTokens = lex(orderSpec);

function afterHeading(heading: string, take: (token: MarkedToken) => boolean): readonly [MarkedToken, MarkedToken] {
  const at = specTokens.findIndex((token) => token.type === "heading" && token.text === heading);
  const found = specTokens.slice(at + 1).find(take);
  if (at === -1 || !found) missing(`${ORDER}/spec/index.md, "${heading}"`);
  return [specTokens[at], found];
}

const markdownOf = (tokens: readonly MarkedToken[]) => tokens.map((token) => token.raw.trimEnd()).join("\n\n");
const [storyHeading, storyQuote] = afterHeading(STORY, (token) => token.type === "blockquote");
const [ruleHeading, ruleProse] = afterHeading(RULE, (token) => token.type === "paragraph");
const [, ruleQuint] = afterHeading(RULE, (token) => token.type === "code");

interface Excerpt {
  readonly id: string;
  readonly label: string;
  readonly caption: string;
  readonly file: string;
  readonly text: string;
}

const PIPELINE: readonly Excerpt[] = [
  {
    id: "story",
    label: "Story",
    caption: "A story says what a person wants from the app, in their own words. This is the order example's checkout.",
    file: "spec/index.md",
    text: markdownOf([storyHeading, storyQuote]),
  },
  {
    id: "rule",
    label: "Rule",
    caption: "Under the story, each rule is one sentence you can check by reading it.",
    file: "spec/index.md",
    text: markdownOf([ruleHeading, ruleProse]),
  },
  {
    id: "model",
    label: "Quint",
    caption: "Under the rule, Quint says the same thing exactly: when a payment is allowed, and what it changes.",
    file: "spec/index.md",
    text: ruleQuint.type === "code" ? ruleQuint.text : missing("Quint block"),
  },
  {
    id: "gen",
    label: "gen/",
    caption: "pnpm gen writes gen/ from the Quint: a TypeScript state machine, an Effect service and React hooks. Nobody edits it or commits it; the app imports it.",
    file: "src/app.vibe",
    text: lines(orderShell, "src/app.vibe", `from "../gen/index.effect.vibe"`, `from "../gen/index.effect.vibe"`),
  },
  {
    id: "app",
    label: "App",
    caption: "The app's own code keeps the orders and sends every event through the generated machine, so it can only do what the rules allow.",
    file: "src/app.vibe",
    text: lines(orderShell, "src/app.vibe", "effect dispatch(", "return [order"),
  },
  {
    id: "check",
    label: "Check",
    caption: "pnpm check simulates the model, proves the generated code and runs the journeys. This journey walks the story through the real app.",
    file: "test/app.test.vibe",
    text: lines(orderJourney, "test/app.test.vibe", "it.effect(", `amount: 6 })`),
  },
  {
    id: "review",
    label: "Review",
    caption: "Once every other stage passes, pnpm check records a hash of each rule's prose and Quint, or, with \"signOff\": true, pnpm accept records it as you sign off. If either changes, the rule comes back for review.",
    file: "spec/lock.json",
    text: lines(orderLock, "spec/lock.json", `"${STORY} / ${RULE}"`, "]"),
  },
];

function PipelineFigure() {
  return (
    <Steps
      label="From a story to a running app, in the order example"
      steps={PIPELINE.map(
        (excerpt): Step => ({
          id: excerpt.id,
          label: excerpt.label,
          content: (
            <div className="flex flex-col gap-3">
              <p className="text-sm leading-6 text-foreground">{excerpt.caption}</p>
              <a
                href={repositoryFileUrl(`${ORDER}/${excerpt.file}`)}
                target="_blank"
                rel="noreferrer"
                className={cn(focusRing, "self-start rounded-sm font-mono text-xs text-muted-foreground hover:text-foreground")}
              >
                {ORDER}/{excerpt.file}
              </a>
              <CodeBlock text={excerpt.text} />
            </div>
          ),
        }),
      )}
    />
  );
}

function stagesTable() {
  const table = docPage("SPEC.md", slugOf("Stages of `pnpm check`"))?.blocks.find((block) => block.kind === "table");
  if (table?.kind !== "table") missing(`SPEC.md, "Stages of \`pnpm check\`"`);
  return table.rows.map(([stage = [], checks = [], skipped = []]) => ({ stage, checks, skipped }));
}

const STAGES = stagesTable();

function CheckStagesFigure() {
  return (
    <Steps
      label="The stages of pnpm check"
      steps={STAGES.map(
        (row, index): Step => ({
          id: String(index),
          label: plainText(row.stage),
          content: (
            <dl className="flex flex-col gap-3 text-sm leading-6">
              <div>
                <dt className="sr-only">Checks</dt>
                <dd className="text-foreground">
                  <Inlines inlines={row.checks} />
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs font-medium text-muted-foreground">Skipped when</dt>
                <dd className="text-muted-foreground">
                  <Inlines inlines={row.skipped} />
                </dd>
              </div>
            </dl>
          ),
        }),
      )}
    />
  );
}

function mermaidUnder(file: DocFile, slug: string): string {
  const blocks = DOC_PAGES.filter((page) => page.file === file).flatMap((page) => page.blocks);
  const at = blocks.findIndex((block) => block.kind === "heading" && block.slug === slug);
  const found = blocks.slice(at + 1).find((block) => block.kind === "heading" || (block.kind === "code" && block.lang === "mermaid"));
  return at !== -1 && found?.kind === "code" ? found.text : missing(`the Mermaid diagram under ${file}#${slug}`);
}

interface Chain {
  readonly nodes: readonly (readonly string[])[];
  readonly links: readonly string[];
}

const CHAIN_LINK = /^(\w+)(?:\["([^"]*)"\])?\s+--\s+"([^"]*)"\s+-->\s+(\w+)(?:\["([^"]*)"\])?$/;

function chainOf(source: string): Chain {
  const [kind, ...lines] = source.trim().split("\n").map((line) => line.trim());
  if (kind !== "flowchart LR") missing(`a left-to-right flowchart, not "${kind}"`);
  const order: string[] = [];
  const labels = new Map<string, string>();
  const links = lines.map((line) => {
    const [, from = "", fromLabel, link = "", to = "", toLabel] = CHAIN_LINK.exec(line) ?? missing(`one link of a chain, not "${line}"`);
    if (order.length === 0) order.push(from);
    if (from !== order.at(-1)) missing(`a chain whose links follow on, not "${line}"`);
    order.push(to);
    if (fromLabel !== undefined) labels.set(from, fromLabel);
    if (toLabel !== undefined) labels.set(to, toLabel);
    return link;
  });
  return { nodes: order.map((id) => (labels.get(id) ?? id).split("<br/>")), links };
}

const RELIES = chainOf(mermaidUnder("SPEC.md", "review"));

function ReliesFigure() {
  return (
    <figure aria-label="Which rules a rule relies on" className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <ol className="flex flex-col items-center gap-2 sm:flex-row sm:flex-wrap">
        {RELIES.nodes.map(([name, ...more], index) => (
          <li key={name} className="flex flex-col items-center gap-2 sm:flex-row">
            {index > 0 && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                {RELIES.links[index - 1]}
                <span aria-hidden className="rotate-90 sm:rotate-0">
                  →
                </span>
              </span>
            )}
            <span className="flex flex-col items-center rounded-lg border border-border bg-background px-3 py-2 text-center">
              <span className="text-sm font-medium text-foreground">{name}</span>
              {more.map((line) => (
                <span key={line} className="font-mono text-xs text-muted-foreground">
                  {line}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

function StatesFigure() {
  const [cursor, setCursor] = useState(() => initialCursor(ORDER_SPEC));
  const view = projectStudio(ORDER_SPEC, cursor);
  const { snapshot } = cursor;
  return (
    <figure className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <figcaption className="border-b border-border px-4 py-3 text-sm leading-6 text-foreground">
        Studio's state view of a simplified checkout, the one on the home page. Click a transition to take it.
      </figcaption>
      <div className="aspect-[800/314] w-full">
        <StateCanvas
          spec={ORDER_SPEC}
          view={view}
          onSelectState={(stateId) => setCursor((prev) => ({ ...prev, focus: { kind: "state", stateId } }))}
          onTriggerTransition={(id) => setCursor((prev) => stepCursor(ORDER_SPEC, prev, id))}
        />
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-border px-3 py-2">
        <span className="truncate font-mono text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">{snapshot.status}</span> units={snapshot.units} · due=
          {formatCents(snapshot.due)} · paid={formatCents(snapshot.paid)}
        </span>
        <Button size="sm" variant="ghost" disabled={view.isInitial} onClick={() => setCursor((prev) => resetCursor(ORDER_SPEC, prev))}>
          Reset
        </Button>
      </div>
    </figure>
  );
}

export const FIGURES: Readonly<Partial<Record<`${DocFile}#${string}`, ComponentType>>> = {
  "README.md#from-a-story-to-a-running-app": PipelineFigure,
  "README.md#what-pnpm-check-runs": CheckStagesFigure,
  "README.md#studio": StatesFigure,
  "SPEC.md#review": ReliesFigure,
};
