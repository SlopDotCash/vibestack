import { useRef, useState, type FormEvent } from "react";
import { Button, Input, Textarea } from "@repo/ui";
import type { ProposalReview } from "../../../vibestack/src/proposal.ts";
import type { Reading } from "../proposal.ts";
import { isDirty, postProposal, type Working } from "./studio.ts";

function Findings({ review: r }: { review: ProposalReview }) {
  return (
    <article className="grid min-w-0 gap-3" aria-label="Rule comparison">
      <p role="status" className="font-medium">{r.open.length ? "Needs clarification" : "Ready for review"} · Unaccepted · Proof pending</p>
      <p className="break-all font-mono text-xs text-muted-foreground">{r.origin.model} · {r.receipt}</p>
      <blockquote className="border-l-2 border-primary pl-3">{r.original}</blockquote>
      {r.open.map((q) => <p className="font-medium" key={q}>{q}</p>)}
      {r.changes.map((e) => (
        <section key={e.id} className="grid gap-2 rounded-md border bg-muted/30 p-3">
          <h4 className="font-medium">{e.id} · line {e.line}</h4>
          <div className="grid grid-cols-[5rem_1fr] gap-2">
            <span className="text-muted-foreground">Saved</span><div>{e.from}</div>
            <span className="font-medium text-primary">Proposed</span><div className="font-medium">{e.to}</div>
          </div>
        </section>
      ))}
      {r.observations.length > 0 && <h4 className="font-semibold">Quint examples · Reachability unchecked</h4>}
      {r.observations.map((c) => (
        <details key={JSON.stringify(c.given)} open={c.changed}>
          <summary className="cursor-pointer">{c.changed ? "Changed" : "Same"} · {c.previous.allowed ? "Allowed" : "Refused"} → {c.proposed.allowed ? "Allowed" : "Refused"}</summary>
          <pre className="whitespace-pre-wrap break-words text-xs">{JSON.stringify(c.given, null, 2)}{"\nSaved    "}{JSON.stringify(c.previous)}{"\nProposed "}{JSON.stringify(c.proposed)}</pre>
        </details>
      ))}
      <details>
        <summary className="cursor-pointer font-medium">Compare complete readings</summary>
        <div className="grid gap-2 xl:grid-cols-2">
          {([["Saved rule", r.current], ["Proposed rule", r.proposed]] as const).map(([name, code]) => (
            <section key={name} className="min-w-0 rounded-md border p-3">
              <h4 className="mb-2 font-semibold">{name}</h4>
              <pre className="whitespace-pre-wrap break-words text-xs">{code}</pre>
            </section>
          ))}
        </div>
      </details>
      <h4 className="font-semibold">Requirements</h4>
      {r.mappings.map((m) => (
        <details key={m.index}>
          <summary className="cursor-pointer">{m.text} · {m.clauses.length} linked · {m.start}–{m.end}</summary>
          {m.components.length > 0 && <p>{m.components.join(", ")}</p>}
          {m.clauses.map((c) => <div key={c.id} className="mt-2 break-words text-xs">
            <p>{c.id} · {r.file} line {c.span.line}</p>
            <p>{c.sentence}</p>
            {c.projection && <pre className="whitespace-pre-wrap">{c.projection}</pre>}
          </div>)}
        </details>
      ))}
      <h4 className="font-semibold">Assumptions</h4>
      <p>{r.assumptions.join(" ") || "None declared by the author."}</p>
    </article>
  );
}

// spec/outline.md, "Story: Review a proposed rule"
export function RuleProposal({ spec, id }: { spec: Working; id: string }) {
  const activeRef = useRef<AbortController | null>(null);
  const [result, setResult] = useState<Reading | string>();
  const [busy, setBusy] = useState(false);
  const clear = () => {
    activeRef.current?.abort();
    activeRef.current = null;
    setBusy(false);
    setResult(undefined);
  };
  const inspect = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => {
      const value = data.get(name);
      return typeof value === "string" ? value.trim() : "";
    };
    clear();
    const controller = new AbortController();
    activeRef.current = controller;
    setBusy(true);
    try {
      const reading = await postProposal({
        file: spec.file, base: spec.base ?? "", id, words: field("words"), components: field("components"),
        reply: field("reply"), model: field("model"),
      }, controller.signal);
      if (!controller.signal.aborted) setResult(reading);
    } catch (e) {
      if (!controller.signal.aborted) setResult((e as Error).message);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  };
  return (
    <details className="rounded-md border bg-background p-3 text-sm" onDoubleClick={(e) => e.stopPropagation()}>
      <summary className="cursor-pointer font-semibold">Review a proposal · {id}</summary>
      {isDirty(spec) ? <p>Finish editing the spec before reviewing its saved rule.</p> :
        <form className="mt-3 grid min-w-0 gap-3" onSubmit={(event) => { void inspect(event); }} onChange={clear} onReset={clear}>
          <label>Requirement<Textarea name="words" maxLength={8000} required rows={3} /></label>
          <label>Allowed components<Input name="components" placeholder="Button, Input" /></label>
          <p className="text-xs text-muted-foreground">Leave both sources blank for an offline request. A local model sees only this rule, the selected symbols and your words. Exclude secrets.</p>
          <label>Offline reply<Textarea name="reply" className="max-h-32 overflow-y-auto font-mono text-xs" maxLength={65536} rows={2} /></label>
          <label>Local Ollama model<Input name="model" placeholder="model:tag" /></label>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="sm" disabled={busy} data-story='spec/outline.md, "Story: Review a proposed rule"' data-quint="reviewAvailable">Inspect proposal</Button>
            <Button type="reset" variant="outline" size="sm">{busy ? "Cancel" : "Clear"}</Button>
          </div>
          {busy && <p role="status">Checking the proposal…</p>}
          {typeof result === "string" ? <p role="alert">{result}</p> : result && ("review" in result ?
            <Findings review={result.review} /> : <label>Offline request<Textarea aria-label="Offline request" readOnly rows={10} className="max-h-64 overflow-y-auto font-mono text-xs" value={result.dictionary} /></label>)}
        </form>}
    </details>
  );
}
