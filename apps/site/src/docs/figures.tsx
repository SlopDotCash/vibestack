import { lazy, Suspense, type ComponentType } from "react";
import { cn, focusRing } from "@repo/ui";
import { PIPELINE, RELIES, STAGES } from "virtual:docs-nav";
import type { DocFile } from "virtual:docs-data";
import { repositoryFileUrl } from "../links.ts";
import { plainText } from "./markdown.ts";
import { CodeBlock, Inlines } from "./Markdown.tsx";
import { Steps, type Step } from "./Steps.tsx";

const ORDER = "examples/order";

const LazyStatesFigure = lazy(() => import("./StatesFigure.tsx").then(({ StatesFigure }) => ({ default: StatesFigure })));

function DeferredStatesFigure() {
  return (
    <Suspense fallback={<div className="aspect-[800/314] w-full rounded-xl border border-border bg-card" />}>
      <LazyStatesFigure />
    </Suspense>
  );
}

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

export const FIGURES: Readonly<Partial<Record<`${DocFile}#${string}`, ComponentType>>> = {
  "README.md#from-a-story-to-a-running-app": PipelineFigure,
  "README.md#what-pnpm-check-runs": CheckStagesFigure,
  "README.md#studio": DeferredStatesFigure,
  "SPEC.md#review": ReliesFigure,
};
