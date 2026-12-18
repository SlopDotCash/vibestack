import { useState } from "react";
import { Button } from "@repo/ui";
import type { PreviewManifest } from "./preview-page.ts";

export function PreviewGallery({ manifest }: { manifest: PreviewManifest }) {
  const [active, setActive] = useState("");
  const selected = manifest.stories.find((entry) => entry.id === active);
  return (
    <section className="grid gap-4 rounded-lg border border-border bg-card p-4" aria-label="Component examples">
      <div className="flex flex-wrap gap-2">
        {manifest.stories.map(({ id, control, variant }) => (
          <Button key={id} size="sm" variant={id === active ? "primary" : "outline"} aria-pressed={active === id}
            onClick={() => setActive(id === active ? "" : id)}>{control} · {variant}</Button>
        ))}
      </div>
      {selected ? <>
        <iframe key={active} title={selected.control + " · " + selected.variant} className="h-64 w-full rounded-md border border-border"
          allow="focus-without-user-activation" sandbox="allow-scripts" referrerPolicy="no-referrer" src={selected.asset} />
        <p className="text-sm text-muted-foreground">{selected.observation}</p>
      </> : <p className="text-sm text-muted-foreground">Choose a state to try it here. Closing the example resets its local changes.</p>}
    </section>
  );
}
