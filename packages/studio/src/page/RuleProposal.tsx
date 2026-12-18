import { useRef, useState, type FormEvent } from "react";
import { Button, Checkbox, Input, Textarea } from "@repo/ui";
import { applyReviewed, cancelReview, rebaseReview, rejectReview } from "../../gen/outline.ts";
import type { Comparison, Decision, Reading } from "../proposal.ts";
import { isDirty, postProposal, S, type Working } from "./studio.ts";

function Scope({ saved }: { saved: Comparison["review"]["saved"] }) {
  return <>
    <p className="break-words font-mono text-xs">{saved.file} · line {saved.line} · {saved.id} · version {saved.version} · {saved.status}</p>
    <details open>
      <summary className="cursor-pointer font-medium">What else to review</summary>
      <h4>Imported definitions</h4>
      {saved.definitions.map((d) => <p key={d.file + d.line}>{d.names.join(", ")} · {d.file} line {d.line}</p>)}
      {!saved.definitions.length && <p>No dependencies found.</p>}
      <h4>Affected controls</h4>
      {saved.controls.map((c) => <p key={c.file + ":" + c.line + ":" + c.quint}>{c.quint ?? c.id} · {c.file} line {c.line} · {c.direct ? "Direct" : "Same story"}</p>)}
      {!saved.controls.length && <p>No linked controls found.</p>}
      {!!saved.markupErrors && <p>Incomplete inventory · {saved.markupErrors} markup errors</p>}
    </details>
  </>;
}

function Findings({ review: r }: Pick<Comparison, "review">) {
  return (
    <article className="grid min-w-0 gap-3" aria-label="Rule comparison">
      <p role="status" className="font-medium">{r.open.length ? "Needs clarification" : "Ready for review"} · Unaccepted · Proof pending</p>
      <p className="break-all font-mono text-xs text-muted-foreground">{r.origin.model} · {r.receipt}</p>
      <Scope saved={r.saved} />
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
      <details>
        <summary className="cursor-pointer font-medium">Normalized clauses · {r.normalized.length}</summary>
        {r.normalized.map((c) => <section key={c.id}>
          <p>{c.id} · line {c.span.line} · {c.sentence}</p>
          <pre className="whitespace-pre-wrap break-words text-xs">{c.quint}</pre>
        </section>)}
      </details>
      <h4 className="font-semibold">Contract annotations</h4>
      {!r.contracts.length && <p>No contract bindings found.</p>}
      {r.contracts.map((c) => <details key={c.ref} open>
        <summary className="cursor-pointer">{c.ref} · line {c.line} · {c.status} · Proof {c.proof}</summary>
        {c.clauses.map((clause) => <p key={clause.line} className="break-words font-mono text-xs">Line {clause.line} · {clause.role} {clause.text}</p>)}
        {c.suggestedAnnotation && <p>Suggested only · {c.suggestedAnnotation.after}</p>}
        <p>{c.assumptions.join(" ")}</p>
      </details>)}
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
function Actions({ result, stale, decide, busy }: { result: Comparison; stale: boolean; decide: (request: Decision) => void; busy: boolean }) {
  const [confirmed, setConfirmed] = useState(false);
  const { ticket, confirmation, review } = result;
  const complete = !review.open.length && review.changedWitnesses.length > 0;
  const author = review.saved.version === 1;
  const session = S.snap?.session;
  const writable = session?.job === "Idle" && !session.unpublished && !session.waiting;
  return <fieldset disabled={busy} className="grid gap-2">
    {stale ? <p role="alert">The source changed. Rebase and review again.</p> :
      complete ? <label><Checkbox checked={confirmed} onCheckedChange={(checked) => setConfirmed(checked === true)} /> I reviewed the changed rule and its effects.</label> :
        <p>Resolve any questions and include a changed example to apply.</p>}
    {!writable && <p role="status">Finish any pending edits, sync or checks before applying.</p>}
    <div className="flex flex-wrap gap-2">
      <Button size="sm" disabled={!writable || !applyReviewed(!stale, author, complete, confirmed)} onClick={() => decide({ action: "apply", ticket, confirmation, confirmed })}
        data-story='spec/outline.md, "Story: Review a proposed rule"' data-quint="applyReviewed">Apply to source</Button>
      {rebaseReview(!stale, author) && <Button size="sm" variant="outline" onClick={() => decide({ action: "rebase", ticket })}
        data-story='spec/outline.md, "Story: Review a proposed rule"' data-quint="rebaseReview">Rebase proposal</Button>}
      <Button size="sm" variant="outline" disabled={!rejectReview(true)} onClick={() => decide({ action: "reject", ticket })}
        data-story='spec/outline.md, "Story: Review a proposed rule"' data-quint="rejectReview">Reject proposal</Button>
    </div>
  </fieldset>;
}

// spec/outline.md, "Story: Review a proposed rule"
export function RuleProposal({ spec, id, projection }: { spec: Working; id: string; projection: boolean }) {
  const activeRef = useRef<AbortController | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [result, setResult] = useState<Reading>();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deciding, setDeciding] = useState(false);
  const [busy, setBusy] = useState(false);
  const clear = () => {
    activeRef.current?.abort();
    activeRef.current = null;
    setBusy(false);
    setResult(undefined);
    setError("");
    setMessage("");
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
        reply: field("reply"), model: field("model"), consent: data.has("consent"),
      }, controller.signal);
      if (!controller.signal.aborted) setResult(reading);
    } catch (e) {
      if (!controller.signal.aborted) setError((e as Error).message);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  };
  const decide = async (request: Decision) => {
    setDeciding(true);
    setError("");
    setMessage("");
    try {
      const next = await postProposal(request);
      if ("applied" in next) {
        formRef.current?.reset();
        setMessage(next.applied ? "Applied to source. Review and proof are still pending." : "Proposal rejected. No files changed.");
      } else {
        setResult(next);
        if (request.action === "rebase") setMessage("Rebased on the saved rule. Review the new comparison.");
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDeciding(false);
    }
  };
  return (
    <details className="rounded-md border bg-background p-3 text-sm" onDoubleClick={(e) => e.stopPropagation()}>
      <summary className="cursor-pointer font-semibold">Review a proposal · {id}</summary>
      {isDirty(spec) ? <p>Finish editing the spec before reviewing its saved rule.</p> : <div className="mt-3 grid min-w-0 gap-3">
        <form ref={formRef} onSubmit={(event) => { void inspect(event); }} onChange={clear} onReset={clear}>
          <fieldset disabled={busy || deciding} className="grid min-w-0 gap-3">
            {projection ? <p>Version 2 · Read-only projection</p> : <>
              <label>Requirement<Textarea name="words" maxLength={8000} required rows={3} /></label>
              <label>Allowed components<Input name="components" placeholder="Button, Input" /></label>
              <p className="text-xs text-muted-foreground">Leave both sources blank for an offline request. Exclude secrets.</p>
              <label>Offline reply<Textarea name="reply" className="max-h-32 overflow-y-auto font-mono text-xs" maxLength={65536} rows={2} /></label>
              <label>Local Ollama model<Input name="model" placeholder="model:tag" /></label>
              <label><Checkbox key={String(busy)} name="consent" /> Send this rule, selected symbols, components and wording to the local model.</label>
            </>}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="sm" data-story='spec/outline.md, "Story: Review a proposed rule"' data-quint="reviewAvailable">{projection ? "Inspect projection" : "Inspect proposal"}</Button>
              <Button type="reset" variant="outline" size="sm">Clear</Button>
            </div>
          </fieldset>
        </form>
        {cancelReview(busy) && <div>
          <p role="status">Checking the proposal…</p>
          <Button variant="outline" size="sm" onClick={() => { clear(); setMessage("Request cancelled. No files changed."); }}
            data-story='spec/outline.md, "Story: Review a proposed rule"' data-quint="cancelReview">Cancel request</Button>
        </div>}
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        {result && "dictionary" in result && <label>Offline request<Textarea aria-label="Offline request" readOnly rows={10} className="max-h-64 overflow-y-auto font-mono text-xs" value={result.dictionary} /></label>}
        {result && "projection" in result && <article aria-label="Read-only projection" className="grid gap-3">
          <Scope saved={result.projection.saved} />
          <p>{result.projection.matches ? "Readings match" : "Readings differ"} · Unaccepted · Proof pending</p>
          <h4>Saved action</h4><pre className="whitespace-pre-wrap">{result.projection.original}</pre>
          <h4>Checked projection</h4><pre className="whitespace-pre-wrap">{result.projection.projected}</pre>
        </article>}
        {result && "review" in result && <>
          <Findings review={result.review} />
          <Actions key={result.ticket} result={result} stale={result.conflict || spec.base !== result.base} busy={deciding} decide={(request) => { void decide(request); }} />
        </>}
      </div>}
    </details>
  );
}
