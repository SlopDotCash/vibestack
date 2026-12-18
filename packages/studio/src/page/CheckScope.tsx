import type { Result } from "../../../vibestack/src/pipeline.ts";

// spec/index.md, "Story: Check"
export function CheckScope({ results }: { results: readonly Result[] }) {
  const rows = results.filter((r) => r.ok && ["always", "sometimes", "proof", "replay", "skipped"].includes(r.stage));
  if (!rows.length) return null;
  return (
    <details className="text-xs">
      <summary data-story='spec/index.md, "Story: Check"' data-quint="checked" className="cursor-pointer font-medium">Proof scope and simulation limits</summary>
      <ul className="mt-2 flex flex-col gap-2 wrap-anywhere">
        {rows.map((r, index) => (
          <li key={index}>
            <span className="font-medium">{r.stage}</span> · {r.summary}
            {r.detail && <pre className="mt-1 whitespace-pre-wrap">{r.detail}</pre>}
          </li>
        ))}
      </ul>
    </details>
  );
}
