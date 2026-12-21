import { useState } from "react";
import { cn, focusRing, Input, Label } from "@repo/ui";
import { bucket, directory, searchBucket, searchEntries, type SearchEntry } from "./reference-shared.ts";

const shards = new Map<string, Promise<SearchEntry[]>>();

function search(letter: string) {
  const pending = shards.get(letter);
  if (pending) return pending;
  const response = fetch("/reference-search/" + letter + ".json", { credentials: "omit", redirect: "error" })
    .then(async (result) => {
      if (!result.ok) throw new Error("Search is unavailable");
      return searchEntries(await result.json(), letter);
    }).catch((error: unknown) => {
      shards.delete(letter);
      throw error;
    });
  shards.set(letter, response);
  return response;
}

interface Results {
  readonly query: string;
  readonly matches?: SearchEntry[];
  readonly failed?: boolean;
}

export function ReferenceSearch({ letters }: { readonly letters: readonly string[] }) {
  const [results, setResults] = useState<Results>({ query: "" });
  const { query, matches, failed } = results;
  const update = (input: string) => {
    const q = input.trim().toLowerCase();
    const letter = searchBucket(q, letters);
    setResults({ query: input, matches: letter ? undefined : [] });
    if (!q || !letter) return;
    const finish = (result: Results) => setResults((previous) => previous.query === input ? result : previous);
    void search(letter).then(
      (rows) => finish({ query: input, matches: rows.filter((row) => row.label.toLowerCase().startsWith(q)) }),
      () => finish({ query: input, failed: true }),
    );
  };
  return (
    <search className="grid gap-2" aria-label="Reference">
      <Label htmlFor="reference-query">Find a declaration</Label>
      <Input type="search" id="reference-query" value={query} autoComplete="off"
        placeholder="Start typing a name" onChange={(event) => update(event.currentTarget.value)}
        className="min-w-0 text-base" />
      {query.trim() && <>
        <p role="status" className="text-sm text-muted-foreground">
          {failed ? "Search is unavailable. Browse the index below." : matches
            ? (matches.length > 12 ? "First 12 of " + matches.length : String(matches.length)) + (matches.length === 1 ? " result" : " results")
            : "Searching…"}
        </p>
        {!!matches?.length && <ul className="divide-y divide-border rounded-lg border border-border">
          {matches.slice(0, 12).map((item) => (
            <li key={item.path}>
              <a className={cn(focusRing, "block rounded-md px-3 py-2 hover:bg-accent")} href={item.path}>
                <span className="font-medium">{item.label}</span>{" "}
                <span className="ml-2 text-xs text-muted-foreground">{item.kind}</span>
                <span className="block font-mono text-xs text-muted-foreground">{item.from}</span>
              </a>
            </li>
          ))}
        </ul>}
        {!!matches && matches.length > 12 && <a href={directory + bucket(query.trim())} className="underline">Browse this section</a>}
      </>}
    </search>
  );
}
