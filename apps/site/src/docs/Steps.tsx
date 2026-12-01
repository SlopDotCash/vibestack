import { useState, type ReactNode } from "react";
import { Button, cn, focusRing } from "@repo/ui";

export interface Step {
  readonly id: string;
  readonly label: string;
  readonly content: ReactNode;
}

function Arrow({ flip = false }: { readonly flip?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={cn("size-4 fill-none stroke-current", flip && "rotate-180")} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

export function Steps({ label, steps }: { readonly label: string; readonly steps: readonly Step[] }) {
  const [at, setAt] = useState(0);
  const current = steps[at];
  const last = steps.length - 1;
  if (!current) return null;

  return (
    <figure aria-label={label} className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-2 border-b border-border px-3 py-3">
        {steps.map((step, index) => (
          <li key={step.id} className="flex items-center gap-1">
            {index > 0 && <span aria-hidden className={cn("hidden h-px w-3 sm:block", index <= at ? "bg-primary" : "bg-border")} />}
            <button
              type="button"
              aria-current={index === at ? "step" : undefined}
              onClick={() => setAt(index)}
              className={cn(
                focusRing,
                "flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors duration-fast",
                index === at
                  ? "bg-primary text-primary-foreground"
                  : index < at
                    ? "text-foreground hover:bg-accent"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <span aria-hidden className="font-mono opacity-70">{index + 1}</span>
              {step.label}
            </button>
          </li>
        ))}
      </ol>
      <div className="min-h-36 px-4 py-4">{current.content}</div>
      <div className="flex items-center justify-between border-t border-border px-3 py-2">
        <Button size="sm" variant="ghost" disabled={at === 0} onClick={() => setAt(at - 1)} aria-label="Previous step">
          <Arrow flip />
        </Button>
        <span className="font-mono text-xs text-muted-foreground" aria-live="polite">
          {at + 1} / {steps.length}
        </span>
        <Button size="sm" variant="ghost" disabled={at === last} onClick={() => setAt(at + 1)} aria-label="Next step">
          <Arrow />
        </Button>
      </div>
    </figure>
  );
}
