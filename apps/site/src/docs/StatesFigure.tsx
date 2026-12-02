import { useState } from "react";
import { Button } from "@repo/ui";
import { StateCanvas } from "../StateCanvas.tsx";
import { formatCents, initialCursor, ORDER_SPEC, projectStudio, resetCursor, stepCursor } from "../studioData.ts";

export function StatesFigure() {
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
