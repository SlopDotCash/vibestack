import { describe, expect, it } from "vitest";
import { graphOfSpec } from "../src/graph.ts";

const spec = `# Order

## Story: Order

### Domain

\`\`\`quint
type Status = Draft | Published | Closed
type State = { status: Status }
val initial: State = { status: Draft }
\`\`\`

### Archive

\`\`\`quint
def canArchive(s: State): bool = not(s.status == Closed) and s.status == Published
def archive(s: State): State = { ...s, status: Closed }
\`\`\`

### Cancel

\`\`\`quint
def canCancel(s: State): bool = not(s.status == Closed)
def cancel(s: State): State = { ...s, status: Closed }
\`\`\`
`;

describe("graphOfSpec guards", () => {
  it("reads a negated status guard as blocking that state, not as the from-state", () => {
    const edges = graphOfSpec("spec/order.md", "spec", spec).edges
      .map((e) => `${e.name}:${e.from}->${e.to}`).sort();
    expect(edges).toEqual([
      "archive:Published->Closed",
      "cancel:Draft->Closed",
      "cancel:Published->Closed",
    ]);
  });
});
