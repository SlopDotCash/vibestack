# StateGraph.tsx

*Source: [packages/studio/src/page/StateGraph.tsx](../../../../../packages/studio/src/page/StateGraph.tsx) · TypeScript · rev `ea64e09fe9f1`*

## Overview

```mermaid
flowchart LR
    shortGuardSnippet["shortGuardSnippet"]
    cleanExpr["cleanExpr"]
    buildRoutedEdges["buildRoutedEdges"]
    segmentHitsBox["segmentHitsBox"]
    clipToBox["clipToBox"]
    formatEdgeLabel["formatEdgeLabel"]
    resolvePillOverlaps["resolvePillOverlaps"]
    layoutTopology["layoutTopology"]
    pillWidth["pillWidth"]
    layoutGraph["layoutGraph"]
    ComposerShell["ComposerShell"]
    InspectorSection["InspectorSection"]
    EdgeInspector["EdgeInspector"]
    ruleProseFor["ruleProseFor"]
    RuleLinkList["RuleLinkList"]
    NodeInspector["NodeInspector"]
    uniqueRuleHeading["uniqueRuleHeading"]
    EdgeLinkList["EdgeLinkList"]
    TransitionComposer["TransitionComposer"]
    ComposerField["ComposerField"]
    StateComposer["StateComposer"]
    OverviewInspector["OverviewInspector"]
    StateGraph["StateGraph"]
    StateGraphCanvas["StateGraphCanvas"]
    SimulatorDock["SimulatorDock"]
    shortGuardSnippet --> cleanExpr
    buildRoutedEdges --> segmentHitsBox
    buildRoutedEdges --> clipToBox
    buildRoutedEdges --> formatEdgeLabel
    buildRoutedEdges --> resolvePillOverlaps
    layoutTopology --> pillWidth
    layoutGraph --> layoutTopology
    layoutGraph --> buildRoutedEdges
    ComposerShell --> InspectorSection
    EdgeInspector --> ruleProseFor
    EdgeInspector --> InspectorSection
    EdgeInspector --> RuleLinkList
    NodeInspector --> uniqueRuleHeading
    NodeInspector --> InspectorSection
    NodeInspector --> EdgeLinkList
    TransitionComposer --> ComposerField
    TransitionComposer --> ComposerShell
    StateComposer --> ComposerField
    StateComposer --> ComposerShell
    OverviewInspector --> InspectorSection
    OverviewInspector --> RuleLinkList
    OverviewInspector --> EdgeLinkList
    StateGraph --> StateGraphCanvas
    StateGraph --> SimulatorDock
```

## Data Shapes & Contracts

### `GraphOverlays` *(Data Shape)* · [StateGraph.tsx:10–14](../../../../../packages/studio/src/page/StateGraph.tsx#L10-L14)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **guards** | yes/no flag | optional |
| **invariants** | yes/no flag | optional |
| **liveness** | yes/no flag | optional |

### `DraftEdge` *(Data Shape)* · [StateGraph.tsx:16–21](../../../../../packages/studio/src/page/StateGraph.tsx#L16-L21)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **from** | text | required |
| **to** | text | required |
| **sender** | text | optional |

### `StateGraphCanvasProps` *(Data Shape)* · [StateGraph.tsx:23–34](../../../../../packages/studio/src/page/StateGraph.tsx#L23-L34)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **graph** | `SpecModelGraph` | required |
| **activeNode** | text | optional |
| **selectedNode** | text | optional |
| **selectedEdge** | text | optional |
| **highlightTransitions** | list of text | optional |
| **showOverlays** | `GraphOverlays` | optional |
| **draftEdge** | `DraftEdge` | optional |
| **onSelectNode** | function returning nothing | optional |
| **onSelectEdge** | function returning nothing | optional |
| **compact** | yes/no flag | optional |

### `Box` *(Data Shape)* · [StateGraph.tsx:36–41](../../../../../packages/studio/src/page/StateGraph.tsx#L36-L41)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **x** | number | required |
| **y** | number | required |
| **w** | number | required |
| **h** | number | required |

### `PositionedNode` *(Data Shape)* · [StateGraph.tsx:43–45](../../../../../packages/studio/src/page/StateGraph.tsx#L43-L45)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **node** | `GraphNode` | required |

### `EdgePill` *(Data Shape)* · [StateGraph.tsx:47–56](../../../../../packages/studio/src/page/StateGraph.tsx#L47-L56)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **edgeId** | text | optional |
| **text** | text | required |
| **x** | number | required |
| **y** | number | required |
| **w** | number | required |
| **h** | number | required |
| **tone** | "default", "selected", "liveness", or "draft" | required |

### `PositionedEdge` *(Data Shape)* · [StateGraph.tsx:58–65](../../../../../packages/studio/src/page/StateGraph.tsx#L58-L65)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **edgeIds** | list of text | required |
| **path** | text | required |
| **tone** | "default", "selected", "liveness", or "draft" | required |
| **dashed** | yes/no flag | required |
| **pills** | list of `EdgePill` | required |

### `GraphLayout` *(Data Shape)* · [StateGraph.tsx:67–73](../../../../../packages/studio/src/page/StateGraph.tsx#L67-L73)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **width** | number | required |
| **height** | number | required |
| **nodes** | list of `PositionedNode` | required |
| **edges** | list of `PositionedEdge` | required |
| **initialMarker** | `{ cx: number; cy: number; path: string }` | optional |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`InspectorMode`** | type | `{ kind: "edge"; edgeId: string } \| { kind: "node"; nodeId: string } \| { kind: "compose-transition"; from: string; to: string } \| { kind: "compose-state" } \| { kind: "overview" }` | [StateGraph.tsx:75–80](../../../../../packages/studio/src/page/StateGraph.tsx#L75-L80) |
| **`SimState`** | type | `{ kind: "loading" } \| { kind: "unavailable"; reason?: string } \| { kind: "ready"; data: SimResult; stepCount: number }` | [StateGraph.tsx:82–85](../../../../../packages/studio/src/page/StateGraph.tsx#L82-L85) |

## Behavior

### `edgeHighlighted(edge, list)`

*Takes `edge` (`GraphEdge`) and `list` (optional list of text); returns yes/no flag.*

Returns false if `!list?.length`, sets the targets to `new Set(list.flatMap((n) => [n, transitionNameFromGuard(n)]))`, and returns whether the targets already contains the edge's name or the edge's guard is present and the targets already contains the edge's guard.

*Source: [StateGraph.tsx:87–91](../../../../../packages/studio/src/page/StateGraph.tsx#L87-L91)*

### `cleanExpr(expr)`

*Takes `expr` (text); returns text.*

Trims whitespace from `expr
    .replace(/^not\s*\(\s*([^()]+?)\s*==\s*([^()]+?)\s*\)$/, "$1 != $2")
    .replace(/\b[a-z]\./g, "")
    .replace(/\s+/g, " ")`.

*Source: [StateGraph.tsx:93–99](../../../../../packages/studio/src/page/StateGraph.tsx#L93-L99)*

### `escapeRegExp(s)`

*Takes `s` (text); returns text.*

Delegates to `s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.

*Source: [StateGraph.tsx:101–103](../../../../../packages/studio/src/page/StateGraph.tsx#L101-L103)*

### `shortGuardSnippet(edge, statusField?)`

*Takes `edge` (`GraphEdge`) and optional `statusField` (text); returns text.*

- When `edge.condition`:
  - Calls `cleanExpr(edge.condition)`.
  - Delegates to `clip(cond, 14)`.
- Returns "" if the edge's guard expr is missing.
- Sets the status re to `new RegExp(`^\\w+\\.${escapeRegExp(statusField)}\\s*==`)` when the status field exists, otherwise nothing (`undefined`).
- Filters `edge.guardExpr.split(/\s+and\s+/).map((c) => c.trim())` to items where `{ if (/^by\s*==/.test(c)) return false; if (statusRe…`.
- Sets the first to `cleanExpr(clauses[0])` when `clauses[0]`, otherwise "".
- Delegates to `clip(first, 14)`.

*Source: [StateGraph.tsx:105–121](../../../../../packages/studio/src/page/StateGraph.tsx#L105-L121)*

### `formatEdgeLabel(edge, showGuards, statusField?, compactLabel?)`

*Takes `edge` (`GraphEdge`), `showGuards` (yes/no flag), optional `statusField` (text), and optional `compactLabel` (yes/no flag); returns text.*

```mermaid
flowchart TD
    s1(["formatEdgeLabel"])
    s2["Set parts"]
    s1 --> s2
    s3{"the show guards exists?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5{"edge.sender and the compact label is missin…?"}
    s3 --> s5
    s6["Appends (${edge.sender}) to parts"]
    s5 -- "Yes" --> s6
    s7["Joins parts with"]
    s5 --> s7
```

- Sets the parts to `[edge.name]`.
- When the show guards exists:
  - Sets the cond to "" when the compact label exists and the edge's condition is missing, otherwise `shortGuardSnippet(edge, statusField)`.
  - If the cond exists, appends ``[${cond}]`` to the parts.
- If `edge.sender` and the compact label is missing and `parts.join(" ").length + edge.sender.length + 3` is at most 24, appends ``(${edge.sender})`` to the parts.
- Joins `parts` with " ".

*Source: [StateGraph.tsx:123–133](../../../../../packages/studio/src/page/StateGraph.tsx#L123-L133)*

### `pillWidth(text)`

*Takes `text` (text); returns number.*

Takes the larger of `54` and `Math.ceil(text.length * 7.2 + 20)`.

*Source: [StateGraph.tsx:135–137](../../../../../packages/studio/src/page/StateGraph.tsx#L135-L137)*

### `clipToBox(box, fromX, fromY, toX, toY, pad)`

*Takes `box` (`Box`), `fromX` (number), `fromY` (number), `toX` (number), `toY` (number), and `pad` (number); returns `[number, number]`.*

- Sets the dx to the to x minus the from x.
- Sets the dy to the to y minus the from y.
- Returns `[fromX, fromY]` if `Math.abs(dx)` is below 0.001 and `Math.abs(dy)` is below 0.001.
- Sets the hw to `box.w / 2 + pad`.
- Sets the hh to `box.h / 2 + pad`.
- Sets the cx to `box.x + box.w / 2`.
- Sets the cy to `box.y + box.h / 2`.
- Sets the tx to `hw / Math.abs(dx)` when `Math.abs(dx)` exceeds 0.001, otherwise the number's positive infinity.
- Sets the ty to `hh / Math.abs(dy)` when `Math.abs(dy)` exceeds 0.001, otherwise the number's positive infinity.
- Takes the smaller of `tx` and `ty`.
- Returns `[cx + dx * t, cy + dy * t]`.

*Source: [StateGraph.tsx:139–151](../../../../../packages/studio/src/page/StateGraph.tsx#L139-L151)*

### `segmentHitsBox(x1, y1, x2, y2, box, margin)`

*Takes `x1` (number), `y1` (number), `x2` (number), `y2` (number), `box` (`Box`), and `margin` (number); returns yes/no flag.*

- Sets the minimum x to the box's x minus the margin.
- Sets the maximum x to `box.x + box.w + margin`.
- Sets the minimum y to the box's y minus the margin.
- Sets the maximum y to `box.y + box.h + margin`.
- For let i = 1; i <= 7; i++:
  - Sets `t` to `i / 8`.
  - Sets the px to `x1 + (x2 - x1) * t`.
  - Sets the py to `y1 + (y2 - y1) * t`.
  - Returns true if the px is at least the minimum x and the px is at most the maximum x and the py is at least the minimum y and the py is at most the maximum y.
- Returns false.

*Source: [StateGraph.tsx:153–165](../../../../../packages/studio/src/page/StateGraph.tsx#L153-L165)*

### `layoutEnumNodes(graph, showInv, compact)`

*Takes `graph` (`SpecModelGraph`), `showInv` (yes/no flag), and `compact` (yes/no flag); returns list of `PositionedNode`.*

```mermaid
flowchart TD
    s1(["layoutEnumNodes"])
    s2["Set { nodes, edges }"]
    s1 --> s2
    s3{"the nodes' length is missing?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["Set w"]
    s3 --> s5
    s6["Set h"]
    s5 --> s6
    s7["Set col step"]
    s6 --> s7
    s8["Set row step"]
    s7 --> s8
    s9["Set out map"]
    s8 --> s9
    s10["Set in map"]
    s9 --> s10
    s11["For each e in edges"]
    s10 --> s11
    s12["Set init"]
    s11 --> s12
    s13["Set depth"]
    s12 --> s13
    s14["Set queue"]
    s13 --> s14
    s15["For queue.length"]
    s14 --> s15
    s16["takes the larger of 0 and ...depth.values()"]
    s15 --> s16
    s17["For each n in nodes"]
    s16 --> s17
    s18["Set coords"]
    s17 --> s18
    s19{"the nodes' length is at most 3?"}
    s18 --> s19
    s20["nodes.forEach((n, i) = coords.set(n.id, { c…"]
    s19 -- "Yes" --> s20
    s21["Maps each item of nodes ((node) = { const c =…"]
    s19 --> s21
    s22["Math.min(...raw.map((n) = n.x))"]
    s21 --> s22
    s23["Math.min(...raw.map((n) = n.y))"]
    s22 --> s23
    s24["Set pad x"]
    s23 --> s24
    s25["Set pad y"]
    s24 --> s25
```

- Sets `{ nodes, edges }` to the graph.
- Returns an empty list if the nodes' length is missing.
- Sets `w` to 158 when the compact exists, otherwise 178.
- Sets `h` to `(compact ? 74 : 84)` when the show inv exists, otherwise `(compact ? 50 : 56)`.
- Sets the col step to 304 when the compact exists, otherwise 368.
- Sets the row step to 176 when the compact exists, otherwise 208.
- Sets the out map to `new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set()]))`.
- Sets the in map to `new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set()]))`.
- Walks through each `e` in the edges:
  - When its from is not its to:
    - Calls `outMap.get(e.from)?.add(e.to)`.
    - Calls `inMap.get(e.to)?.add(e.from)`.
- Sets the init to `nodes.find((n) => n.initial)` (falling back to the first item in the nodes).
- Sets the depth to `new Map<string, number>([[init.id, 0]])`.
- Sets the queue to `[init.id]`.
- While `queue.length`:
  - Calls `queue.shift()`.
  - Looks up the cur in the depth.
  - Walks through each next in `outMap.get(cur) ?? []`:
    - When the depth does not contain the next:
      - Saves the next in the depth.
      - Appends the next to the queue.
- Takes the larger of `0` and `...depth.values()`.
- Walks through each `n` in the nodes:
  - If the depth does not contain its ID, saves its ID in the depth.
- Sets the coords to `new Map<string, { col: number; row: number }>()`.
- When the nodes' length is at most 3:
  - Calls `nodes.forEach((n, i) => coords.set(n.id, { col: i, row: 0 }))`.
- Otherwise:
  - Sets the used top to `new Set<string>()`.
  - Sets the main nodes to an empty list.
  - Walks through each `n` in the nodes:
    - Looks up its ID in the depth.
    - Sets the outs to `[...(outMap.get(n.id) ?? [])]`.
    - Sets the ins to `[...(inMap.get(n.id) ?? [])]`.
    - Sets the bidir host to whether `d` is at least 2 and the outs' length is 1 and `ins.includes(outs[0])` and `depth.get(outs[0])` is `d - …`.
    - When the bidir host exists and the used top does not contain the bidir host:
      - Adds the bidir host to the used top.
      - Saves its ID in the coords.
      - Skips to the next iteration.
    - Sets the returns early to `d >= 2 && outs.length > 0 && outs.every((t) => (depth.get(t) ?? 0) < d - 1)`.
    - When the returns early exists and the ins is non-empty:
      - Sets the avg col to `((depth.get(ins[0]) ?? d - 1) + (depth.get(outs[0]) ?? 0)) / 2`.
      - Saves its ID in the coords.
      - Skips to the next iteration.
    - Appends `n` to the main nodes.
  - Sets the by col to `new Map<number, GraphNode[]>()`.
  - Walks through each `n` in the main nodes:
    - Takes the smaller of `depth.get(n.id)!` and `3`.
    - Saves `c` in the by col.
  - Walks through each entry (`col` and `group`) in the by col:
    - Calls `group.forEach((n, idx) => { const row = group.length === 1 ? 0 : idx - (group.length - …`.
- Transforms each item of the nodes.
- Calls `Math.min(...raw.map((n) => n.x))`.
- Calls `Math.min(...raw.map((n) => n.y))`.
- Sets the pad x to 52 when the compact exists, otherwise 68.
- Sets the pad y to 64 when the compact exists, otherwise 76.
- Transforms each item of the raw.

*Source: [StateGraph.tsx:167–246](../../../../../packages/studio/src/page/StateGraph.tsx#L167-L246)*

### `layoutProjectedNodes(graph, compact)`

*Takes `graph` (`SpecModelGraph`) and `compact` (yes/no flag); returns list of `PositionedNode`.*

- Sets `w` to 186 when the compact exists, otherwise 206.
- Sets `h` to 72 when the compact exists, otherwise 80.
- Sets the col step to 356 when the compact exists, otherwise 420.
- Sets the row step to 216 when the compact exists, otherwise 244.
- Sets the pad x to 48 when the compact exists, otherwise 64.
- Sets the pad y to 64 when the compact exists, otherwise 76.
- Transforms each item of the graph's nodes.

*Source: [StateGraph.tsx:248–262](../../../../../packages/studio/src/page/StateGraph.tsx#L248-L262)*

### `resolvePillOverlaps(pills, nodes)`

*Takes `pills` (list of `EdgePill`) and `nodes` (list of `PositionedNode`).*

```mermaid
flowchart TD
    s1(["resolvePillOverlaps"])
    s2["Set pill margin"]
    s1 --> s2
    s3["Set node margin"]
    s2 --> s3
    s4["For let pass = 0; pass 40; pass++"]
    s3 --> s4
```

- Sets the pill margin to 8.
- Sets the node margin to 8.
- For let pass = 0; pass < 40; pass++:
  - Sets the moved to false.
  - For let i = 0; i < pills.length; i++:
    - For let j = i + 1; j < pills.length; j++:
      - Sets `a` to the entry for `i` in pills.
      - Sets `b` to the entry for `j` in pills.
      - Sets the ox to `(a.w + b.w) / 2 + pillMargin - Math.abs(a.x - b.x)`.
      - Sets the oy to `(a.h + b.h) / 2 + pillMargin - Math.abs(a.y - b.y)`.
      - When the ox exceeds 0 and the oy exceeds 0:
        - When the ox is below `oy * 0.7`:
          - Sets the shift to `Math.ceil(ox / 2) + 1`.
          - When the a's x is at most the b's x:
            - Updates `a.x -= shift`.
            - Updates `b.x += shift`.
          - Otherwise:
            - Updates `a.x += shift`.
            - Updates `b.x -= shift`.
        - Otherwise:
          - Sets the shift to `Math.ceil(oy / 2) + 1`.
          - When the a's y is at most the b's y:
            - Updates `a.y -= shift`.
            - Updates `b.y += shift`.
          - Otherwise:
            - Updates `a.y += shift`.
            - Updates `b.y -= shift`.
        - Updates the moved to true.
    - Sets `p` to the entry for `i` in pills.
    - Walks through each `n` in the nodes:
      - Sets the nx to `n.x + n.w / 2`.
      - Sets the ny to `n.y + n.h / 2`.
      - Sets the ox to `(p.w + n.w) / 2 + nodeMargin - Math.abs(p.x - nx)`.
      - Sets the oy to `(p.h + n.h) / 2 + nodeMargin - Math.abs(p.y - ny)`.
      - When the ox exceeds 0 and the oy exceeds 0:
        - When the oy is at most the ox:
          - Updates `p.y += p.y <= ny ? -(oy + 3) : oy + 3`.
        - Otherwise:
          - Updates `p.x += p.x <= nx ? -(ox + 3) : ox + 3`.
        - Updates the moved to true.
  - If the moved is missing, exits the loop.

*Source: [StateGraph.tsx:264–303](../../../../../packages/studio/src/page/StateGraph.tsx#L264-L303)*

### `translateSvgPath(d, dx, dy)`

*Takes `d` (text), `dx` (number), and `dy` (number); returns text.*

Delegates to `d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x: string, y: string) => `${Numbe…`.

*Source: [StateGraph.tsx:305–307](../../../../../packages/studio/src/page/StateGraph.tsx#L305-L307)*

### `buildRoutedEdges(graph, positioned, opts)`

*Takes `graph` (`SpecModelGraph`), `positioned` (list of `PositionedNode`), and `opts` (`{ showGuards: boolean; showLiveness: boolean; draftEdge?: D…`); returns list of `PositionedEdge`.*

```mermaid
flowchart TD
    s1(["buildRoutedEdges"])
    s2["Set node map"]
    s1 --> s2
    s3["Set bundles"]
    s2 --> s3
    s4["For each e in graph.edges"]
    s3 --> s4
    s5["Set graph cx"]
    s4 --> s5
    s6["Set graph cy"]
    s5 --> s6
    s7["Set routed"]
    s6 --> s7
    s8["For each [key, list] in bundles"]
    s7 --> s8
    s9{"opts.draftEdge and the node map already con…?"}
    s8 --> s9
    s10["nodeMap.get(opts.draftEdge.from)"]
    s9 -- "Yes" --> s10
    s11["resolvePillOverlaps(routed.flatMap((r) = r.pi…"]
    s9 --> s11
    s12(["Return routed"])
    s11 --> s12
```

- Sets the node map to `new Map(positioned.map((n) => [n.node.id, n]))`.
- Sets the bundles to `new Map<string, GraphEdge[]>()`.
- Walks through each `e` in the graph's edges:
  - When the node map already contains its from or the node map does not contain its to:
    - Sets the key to whether ``${e.from}--` exceeds `${e.to}``.
    - Saves the key in the bundles.
- Sets the graph cx to `positioned.reduce((s, n) => s + n.x + n.w / 2, 0) / Math.max(1, positioned.length)`.
- Sets the graph cy to `positioned.reduce((s, n) => s + n.y + n.h / 2, 0) / Math.max(1, positioned.length)`.
- Sets the routed to an empty list.
- Walks through each entry (`key` and `list`) in the bundles:
  - Looks up `list[0].from` in the node map.
  - Looks up `list[0].to` in the node map.
  - Sets the is self to whether the from box is the to box.
  - Sets the has reverse to whether the is self is missing and the bundles already contains ``${list[0].to}-->${list[0].from}``.
  - Sets the live edge to `list.find((e) => e.liveness)` when `opts.showLiveness`, otherwise nothing (`undefined`).
  - Sets the tone to "liveness" when the live edge exists, otherwise "default".
  - Calls `Boolean(liveEdge)`.
  - Sets the path to nothing (`undefined`).
  - Sets the lx to nothing (`undefined`).
  - Sets the ly to nothing (`undefined`).
  - Sets the self directory to -1.
  - When the is self exists:
    - Sets the cx to `fromBox.x + fromBox.w / 2`.
    - Checks whether any item in the positioned satisfies `n` is not the from box and `Math.abs((n.x + n.w / 2) - cx)` is below `fr…`.
    - When the blocked above is missing:
      - Sets the y0 to the from box's y.
      - Updates the path to ``M ${cx - 26},${y0} C ${cx - 42},${y0 - 52} ${cx + 42},${y0…`.
      - Updates the lx to `Math.round(cx)`.
      - Updates the ly to `Math.round(y0 - 44)`.
      - Updates the self directory to -1.
    - Otherwise:
      - Sets the y0 to `fromBox.y + fromBox.h`.
      - Checks whether any item in the positioned satisfies `n` is not the from box and its y exceeds the from box's y and `n.x + n.w / 2` is below `…`.
      - Checks whether any item in the positioned satisfies `n` is not the from box and its y exceeds the from box's y and `n.x + n.w / 2` exceeds `…`.
      - Sets the shift right to 38 when the has bottom left exists and the has bottom right is missing, otherwise 0.
      - Sets the ax to `cx + shiftRight * 0.5`.
      - Updates the path to ``M ${Math.round(ax - 24)},${y0} C ${Math.round(ax - 32)},${…`.
      - Updates the lx to `Math.round(cx + shiftRight)`.
      - Updates the ly to `Math.round(y0 + 46)`.
      - Updates the self directory to 1.
  - Otherwise:
    - Sets the ax to `fromBox.x + fromBox.w / 2`.
    - Sets the ay to `fromBox.y + fromBox.h / 2`.
    - Sets the bx to `toBox.x + toBox.w / 2`.
    - Sets the by to `toBox.y + toBox.h / 2`.
    - Sets the dx to the bx minus the ax.
    - Sets the dy to the by minus the ay.
    - Sets the dist to whether `Math.hypot(dx, dy)` or `1`.
    - Sets the nx to `-dy / dist`.
    - Sets the ny to `dx / dist`.
    - Checks whether any item in the positioned satisfies `n` is not the from box and `n` is not the to box and `segmentHitsBox(ax, a…`.
    - Sets the bow to 0.
    - When the has reverse exists:
      - Updates the bow to 48.
    - Otherwise:
      - When the hits other exists:
        - Sets the mx to `(ax + bx) / 2`.
        - Sets the my to `(ay + by) / 2`.
        - Sets the side to 1 when `(mx - graphCx) * nx + (my - graphCy) * ny` is at least 0, otherwise -1.
        - Updates the bow to `78 * side`.
      - Otherwise:
        - If `Math.abs(dx)` exceeds 40 and `Math.abs(dy)` exceeds 40, updates the bow to 26.
    - Sets the ctrl x to `(ax + bx) / 2 + nx * bow`.
    - Sets the ctrl y to `(ay + by) / 2 + ny * bow`.
    - Calls `clipToBox(fromBox, ax, ay, ctrlX, ctrlY, 1)`.
    - Calls `clipToBox(toBox, bx, by, ctrlX, ctrlY, 5)`.
    - Updates the path to whether `Math.abs(bow)` is below `1 ? `M ${Math.round(sx)},${Math.round(sy)} …`.
    - Sets the apex x to `0.25 * sx + 0.5 * ctrlX + 0.25 * ex`.
    - Sets the apex y to `0.25 * sy + 0.5 * ctrlY + 0.25 * ey`.
    - Sets the push to 16 when the has reverse exists, otherwise whether `Math.abs(bow)` is below `1 ? 0 : 10`.
    - Updates the lx to `Math.round(apexX + nx * push)`.
    - Updates the ly to `Math.round(apexY + ny * push)`.
  - Sets the pills to an empty list.
  - When the is self exists and the list's length is at most 3:
    - Calls `list.forEach((e, idx) => { const text = formatEdgeLabel(e, opts.showGuards, graph.statu…`.
  - Otherwise:
    - When the list's length is at most 2:
      - Calls `list.forEach((e, idx) => { const text = formatEdgeLabel(e, opts.showGuards, graph.statu…`.
    - Otherwise:
      - Sets the joined to ``${list.slice(0, 2).map((e) => e.name).join(" · ")} +${list.length - 2}``.
      - Appends an object containing `id`, `key`, `edgeId`, `text`, and `x` to the pills.
  - When `liveEdge?.liveness`:
    - Sets the l text to ``↝ within ${liveEdge.liveness.within}`` when the live edge's liveness within is present, otherwise ``…`.
    - Appends an object containing `id`, `key`, `text`, `x`, and `y` to the pills.
  - Appends an object containing `id`, `edgeIds`, and `path` to the routed.
- When `opts.draftEdge` and the node map already contains the opts's draft edge from and the node map already contains the opts's draft edge to:
  - Looks up the opts's draft edge from in the node map.
  - Looks up the opts's draft edge to in the node map.
  - Sets the ax to `f.x + f.w / 2`.
  - Sets the ay to `f.y + f.h / 2`.
  - Sets the bx to `t.x + t.w / 2`.
  - Sets the by to `t.y + t.h / 2`.
  - Sets the label to whether ``+ ${opts.draftEdge.name || "transition"}${opts.draftEdge.sender ? ` (${opts.draftE…`.
  - When `f` is `t`:
    - Sets the y0 to `f.y + f.h`.
    - Appends an object containing `id`, `edgeIds`, `tone`, and `dashed` to the routed.
  - Otherwise:
    - Calls `Math.max(...positioned.map((n) => n.y + n.h))`.
    - Calls `Math.round((ax + bx) / 2)`.
    - Calls `Math.round(maxY + 104)`.
    - Calls `clipToBox(f, ax, ay, ctrlX, ctrlY, 1)`.
    - Calls `clipToBox(t, bx, by, ctrlX, ctrlY, 5)`.
    - Calls `Math.round(maxY + 48)`.
    - Appends an object containing `id`, `edgeIds`, `tone`, and `dashed` to the routed.
- Calls `resolvePillOverlaps(routed.flatMap((r) => r.pills), positioned)`.
- Returns the routed.

*Source: [StateGraph.tsx:309–454](../../../../../packages/studio/src/page/StateGraph.tsx#L309-L454)*

### `layoutTopology(graph, opts)`

*Takes `graph` (`SpecModelGraph`) and `opts` (`{ showGuards: boolean; draftEdge?: DraftEdge; compact: bool…`); returns `GraphLayout`.*

- Sets the hub to `graph.nodes[0]` (falling back to an object containing `id` and `label`).
- Takes the smaller of `graph.stateFields.length` and `6`.
- Sets the hub w to 196 when `opts.compact`, otherwise 220.
- Takes the larger of `82` and `46 + fieldsCount * 16`.
- Sets the card w to 164 when `opts.compact`, otherwise 186.
- Sets the card h to 34.
- Sets the gap y to 14.
- Sets the edges list to the graph's edges.
- Calls `Math.ceil(edgesList.length / 2)`.
- Sets the right count to the edges list's length minus the left count.
- Calls `Math.max(1, leftCount, rightCount + (opts.draftEdge ? 1 : 0))`.
- Sets the col height to `maxCol * cardH + Math.max(0, maxCol - 1) * gapY`.
- Takes the larger of `260` and `Math.max(hubH, colHeight) + 96`.
- Sets the width to 640 when `opts.compact`, otherwise 760.
- Calls `Math.round((width - hubW) / 2)`.
- Calls `Math.round((height - hubH) / 2)`.
- Sets the hub box to an object containing `node`, `x`, `y`, `w`, and `h`.
- Sets the positioned edges to an empty list.
- Helper **`placeColumn(items, side)`:**
  - Calls `Math.round((height - (items.length * cardH + Math.max(0, items.length - 1) * gapY)) / 2)`.
  - Sets the x center to `Math.round(hubX / 2)` when the side is "left", otherwise `Math.round(hubX + hubW + (width - hubX - h…`.
  - Calls `items.forEach((e, idx) => { const cy = startY + idx * (cardH + gapY) + cardH / 2; const…`.
- Calls `placeColumn(edgesList.slice(0, leftCount), "left")`.
- Calls `placeColumn(edgesList.slice(leftCount), "right")`.
- When `opts.draftEdge`:
  - Sets the label to whether ``+ ${opts.draftEdge.name || "transition"} · draft``.
  - Takes the larger of `130` and `pillWidth(label)`.
  - Calls `Math.round(width / 2)`.
  - Takes the smaller of `height - 26` and `hubY + hubH + 46`.
  - Appends an object containing `id`, `edgeIds`, `tone`, and `dashed` to the positioned edges.
- Returns an object containing `width`, `nodes`, `edges`, `initialMarker`, and `cx`.

*Source: [StateGraph.tsx:456–516](../../../../../packages/studio/src/page/StateGraph.tsx#L456-L516)*

### `layoutGraph(graph, opts)`

*Takes `graph` (`SpecModelGraph`) and `opts` (`{ showGuards: boolean; showInvariants: boolean; showLivenes…`); returns `GraphLayout`.*

- If the graph's projection kind is "topology", delegates to `layoutTopology(graph, opts)`.
- Sets the nodes to `layoutProjectedNodes(graph, opts.compact)` when the graph's projection kind is "projected", otherwise `…`.
- Calls `buildRoutedEdges(graph, nodes, opts)`.
- Sets the all xs to `[ ...nodes.flatMap((n) => [n.x, n.x + n.w]), ...edges.flatMap((e) => e.pills.flatMa…`.
- Sets the all ys to `[ ...nodes.flatMap((n) => [n.y, n.y + n.h]), ...edges.flatMap((e) => e.pills.flatMa…`.
- Sets the minimum x to `Math.min(...allXs)` when `allXs.length`, otherwise 0.
- Sets the minimum y to `Math.min(...allYs)` when `allYs.length`, otherwise 0.
- Sets the shift x to `Math.round(36 - minX)` when the minimum x is below 36, otherwise 0.
- Sets the shift y to `Math.round(28 - minY)` when the minimum y is below 28, otherwise 0.
- Sets the shifted nodes to `nodes.map((n) => ({ ...n, x: n.x + shiftX, y: n.y + shiftY }))` when the shift x exists or the shift y exists, otherwise `…`.
- Sets the shifted edges to `shiftX || shiftY ? edges.map((edge) => ({ ...edge, path: translateSvgPath(edge.path…`.
- Calls `Math.max( opts.compact ? 560 : 760, ...shiftedNodes.map((n) => n.x + n.w + 40), ...shif…`.
- Calls `Math.max( opts.compact ? 360 : 440, ...shiftedNodes.map((n) => n.y + n.h + 40), ...shif…`.
- Sets the init node to `shiftedNodes.find((n) => n.node.initial)` (falling back to the first item in the shifted nodes).
- Sets the initial marker to `initNode ? { cx: Math.max(12, initNode.x - 28), cy: Math.round(initNode.y + initNod…`.
- Returns an object containing `width`, `height`, `nodes`, and `edges`.

*Source: [StateGraph.tsx:518–573](../../../../../packages/studio/src/page/StateGraph.tsx#L518-L573)*

### `StateGraphCanvas(graph, activeNode, selectedNode, selectedEdge, highlightTransitions, showOverlays, draftEdge, onSelectNode, onSelectEdge, compact?)`

Deterministic interactive SVG state machine diagram reusable in StateGraph and SplitView.

*Accepts props `graph`, `activeNode`, `selectedNode`, `selectedEdge`, `highlightTransitions`, `showOverlays`, `draftEdge`, `onSelectNode`, `onSelectEdge`, and optional `compact`.*

- Calls `useId().replace(/:/g, "")`.
- Sets the show guards to `showOverlays?.guards` (falling back to true).
- Sets the show invariants to `showOverlays?.invariants` (falling back to true).
- Sets the show liveness to `showOverlays?.liveness` (falling back to true).
- Memoizes `layout` when [graph, showGuards, showInvariants, showLivenes… changes.
- Memoizes `edgeById` when [graph.edges] changes.
- If the layout is missing, renders a `EmptyState` component.
- Helper **`isHighlightedEdgeId(edgeId)`:**
  - Returns true if the edge ID is the selected edge.
  - Looks up the edge ID in the edge by ID.
  - Returns `raw ? edgeHighlighted(raw, highlightTransitions) : false`.
- Helper **`markerFor(tone)`** — Returns whether the tone is "selected" or `tone === "draft" ? `url(#${uid}-pri)` : tone === "liveness" ? `url…`.
- Helper **`edgeStroke(tone)`** — Returns whether the tone is "selected" or `tone === "draft" ? "stroke-primary" : tone === "liveness" ? "strok…`.
- Helper **`pillRectClass(tone)`** — Returns whether the tone is "selected" or `tone === "draft" ? "fill-accent stroke-primary" : tone === "livene…`.
- Helper **`pillTextClass(tone)`** — Returns whether the tone is "selected" or `tone === "draft" ? "fill-primary font-medium" : tone === "liveness…`.
- Renders a "Initial state marker" layout, iterating over `layout.nodes`, `layout.edges`, and `subLines`.

*Source: [StateGraph.tsx:576–786](../../../../../packages/studio/src/page/StateGraph.tsx#L576-L786)*

### `primitiveToString(v, fallback)`

--- Live guard & state formatting helpers ----------------------------------------------------------------------

*Takes `v` and `fallback` (text); returns text.*

Returns whether `v` is a string or `v` is a number or `typeof v` is `"boolean" ? String(v) : fa…`.

*Source: [StateGraph.tsx:790–792](../../../../../packages/studio/src/page/StateGraph.tsx#L790-L792)*

### `formatStateCompact(state)`

*Takes `state`; returns text.*

Returns JSON.stringify(state) ?? " if the state is missing or the state is not an object or the state is an array, lists the entries of `state as Record<string, unknown>`, and returns ``{ ${entries.map(([k, v]) => `${k}: ${formatStateValue(v, true)}`).join(", ")} }``.

*Source: [StateGraph.tsx:794–798](../../../../../packages/studio/src/page/StateGraph.tsx#L794-L798)*

### `evaluateGuardClause(clause, state, sender, overallAllowed)`

*Takes `clause` (text), `state`, `sender` (optional text), and `overallAllowed` (optional yes/no flag); returns `{ status: "ok" | "bad" | "unknown"; label: string; }`.*

```mermaid
flowchart TD
    s1(["evaluateGuardClause"])
    s2["Set rec"]
    s1 --> s2
    s3["/^by\s*==\s*([A-Z]\w*)$/.exec(clause)"]
    s2 --> s3
    s4{"the by eq exists?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6{"the rec exists?"}
    s4 --> s6
    s7["/^\w+\.([A-Za-z_]\w*)\s*==\s*([A-Za-z0-9_-]…"]
    s6 -- "Yes" --> s7
    s8{"the overall allowed is true?"}
    s6 --> s8
    s9["Return { status: ok, label: ✓ }"]
    s8 -- "Yes" --> s9
    s10{"the overall allowed is false?"}
    s8 --> s10
    s11["Return { status: unknown, label: · }"]
    s10 -- "Yes" --> s11
    s12(["Return { status: unknown, label: }"])
    s10 --> s12
```

- Sets the rec to `state && typeof state === "object" && !Array.isArray(state) ? (state as Record<stri…`.
- Calls `/^by\s*==\s*([A-Z]\w*)$/.exec(clause)`.
- If the by eq exists, returns `{ status: "ok", label: `✓ ${byEq[1]}` }` when the sender is missing, otherwise returns whether the sender is `byEq[1] ? { status: "ok", label: "✓" } : { status: "bad", label: `✗ (${sender}…`.
- When the rec exists:
  - Calls `/^\w+\.([A-Za-z_]\w*)\s*==\s*([A-Za-z0-9_"-]+)$/.exec(clause)`.
  - When the eq exists and `eq[1] in rec`:
    - Calls `String(rec[eq[1]])`.
    - Calls `eq[2].replace(/^"|"$/g, "")`.
    - Returns whether the actual is `expected ? { status: "ok", label: "✓" } : { status: "bad", label: `✗ (${actual…`.
  - Calls `/^\w+\.([A-Za-z_]\w*)\s*!=\s*([A-Za-z0-9_"-]+)$/.exec(clause)`.
  - When the neq exists and `neq[1] in rec`:
    - Calls `String(rec[neq[1]])`.
    - Calls `neq[2].replace(/^"|"$/g, "")`.
    - Returns whether the actual is not `expected ? { status: "ok", label: "✓" } : { status: "bad", label: `✗ (${actual…`.
  - Calls `/^\w+\.([A-Za-z_]\w*)\s*(>|>=|<|<=)\s*(-?\d+)$/.exec(clause)`.
  - When the cmp exists and `typeof rec[cmp[1]]` is "number":
    - Sets the value to `rec[cmp[1]]`.
    - Parses `cmp[3]` as a number.
    - Sets the ok to whether the value exceeds the rhs when `cmp[2] === ">"`, otherwise whether `cmp[2] === ">=" ? val >= rhs : cmp[2] === "<" ? val < …`.
    - Returns `ok ? { status: "ok", label: `✓ (${val})` } : { status: "bad", label: `✗ (${val})` }`.
  - Calls `/^not\s*\(\s*\w+\.([A-Za-z_]\w*)\s*\)$/.exec(clause)`.
  - When the neg bool exists and `typeof rec[negBool[1]]` is "boolean":
    - Sets the ok to `!rec[negBool[1]]`.
    - Returns `ok ? { status: "ok", label: "✓" } : { status: "bad", label: "✗ (true)" }`.
  - Calls `/^\w+\.([A-Za-z_]\w*)$/.exec(clause)`.
  - When the position bool exists and `typeof rec[posBool[1]]` is "boolean":
    - Calls `Boolean(rec[posBool[1]])`.
    - Returns `ok ? { status: "ok", label: "✓" } : { status: "bad", label: "✗ (false)" }`.
- Returns `{ status: "ok", label: "✓" }` if the overall allowed is true.
- Returns `{ status: "unknown", label: "·" }` when the overall allowed is false, otherwise returns `{ status: "unknown", label: "" }`.

*Source: [StateGraph.tsx:800–846](../../../../../packages/studio/src/page/StateGraph.tsx#L800-L846)*

### `ruleProseFor(spec, key)`

*Takes `spec` (`Working`) and `key` (text); returns text.*

- Walks through each story in the spec's outline stories:
  - Walks through each rule in its rules:
    - If `ruleKey(story.title, rule.title)` is the key, joins `itemsOf(rule.body).filter((i) => !i.quint).map((i) => i.text)` with "\n\n".
- Returns "".

*Source: [StateGraph.tsx:848–857](../../../../../packages/studio/src/page/StateGraph.tsx#L848-L857)*

### `uniqueRuleHeading(spec, base)`

*Takes `spec` (`Working`) and `base` (text); returns text.*

```mermaid
flowchart TD
    s1(["uniqueRuleHeading"])
    s2["Set existing"]
    s1 --> s2
    s3{"the existing does not contain the base?"}
    s2 --> s3
    s4["Return base"]
    s3 -- "Yes" --> s4
    s5["For let i = 2; i 100; i++"]
    s3 --> s5
    s6(["Return ${base} (${Date.now()})"])
    s5 --> s6
```

- Sets the existing to `new Set(spec.outline.stories.flatMap((s) => s.rules.map((r) => r.title.trim())))`.
- Returns the base if the existing does not contain the base.
- For let i = 2; i < 100; i++:
  - Sets the candidate to ``${base} (${i})``.
  - Returns the candidate if the existing does not contain the candidate.
- Returns ``${base} (${Date.now()})``.

*Source: [StateGraph.tsx:859–867](../../../../../packages/studio/src/page/StateGraph.tsx#L859-L867)*

### `InspectorSection(label, count?, defaultOpen?, children)`

--- Inspector Sub-Panels ---------------------------------------------------------------------------------------

*Accepts props `label` (`ReactNode`), optional `count` (number), optional `defaultOpen` (yes/no flag), and `children` (`ReactNode`).*

Renders a `CollapsibleSection` component.

*Source: [StateGraph.tsx:871–873](../../../../../packages/studio/src/page/StateGraph.tsx#L871-L873)*

### `RuleLinkList(file, items, glyph, tone?, showCheck?)`

*Accepts props `file` (text), `items` (list of `{ name: string; ruleKey: string }`), `glyph` (text), optional `tone` (text), and optional `showCheck` (yes/no flag).*

Renders a UI section, iterating over `items`.

*Source: [StateGraph.tsx:875–903](../../../../../packages/studio/src/page/StateGraph.tsx#L875-L903)*

### `EdgeLinkList(edges, onSelectEdge, describe, empty?)`

*Accepts props `edges` (list of `GraphEdge`), `onSelectEdge` (function returning nothing), `describe` (function returning text), and optional `empty` (text).*

Returns `empty ? <div className="text-xs text-muted-foreground">{empty}</div> : null` if the edges' length is missing, then renders a layout, iterating over `edges`.

*Source: [StateGraph.tsx:905–932](../../../../../packages/studio/src/page/StateGraph.tsx#L905-L932)*

### `ComposerField(id, label, value, onChange, mono?, children?)`

*Accepts props `id` (text), `label` (`ReactNode`), `value` (text), `onChange` (function returning nothing), optional `mono` (yes/no flag), and optional `children` (`ReactNode`).*

Renders a layout, composed of `Label`, `Input`.

*Source: [StateGraph.tsx:934–956](../../../../../packages/studio/src/page/StateGraph.tsx#L934-L956)*

### `ComposerShell(title, file, diffPreview, canApply, onApply, onClose, children)`

*Accepts props `title` (text), `file` (text), `diffPreview` (text), `canApply` (yes/no flag), `onApply` (function returning nothing), `onClose` (function returning nothing), and `children` (`ReactNode`).*

Renders a layout, composed of `IconButton`, `InspectorSection`, `Button`.

*Source: [StateGraph.tsx:958–995](../../../../../packages/studio/src/page/StateGraph.tsx#L958-L995)*

### `EdgeInspector(spec, graph, edge, sim)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), `edge` (`GraphEdge`), and `sim` (`SimState`).*

- Sets the from label to `graph.nodes.find((n) => n.id === edge.from)?.label` (falling back to the edge's from).
- Sets the to label to `graph.nodes.find((n) => n.id === edge.to)?.label` (falling back to the edge's to).
- Calls `ruleProseFor(spec, edge.ruleKey)`.
- Sets the sim ev to `sim.data.enabledEvents?.find((e) => e.name === edge.name)` when the sim is a ready, otherwise `…`.
- Sets the clauses to `edge.guardExpr ? [...new Set(edge.guardExpr.split(/\s+and\s+/).map((c) => c.trim())…`.
- Sets the preserved count to `graph.globalInvariants.length + graph.stepRules.length`.
- Renders a "→" view, composed of `IconButton`, `Markdown`, `InspectorSection`, `Quint`, `RuleLinkList`, iterating over `clauses`.

*Source: [StateGraph.tsx:997–1095](../../../../../packages/studio/src/page/StateGraph.tsx#L997-L1095)*

### `NodeInspector(spec, graph, node, activeNode?, onSelectEdge, onStartTransition)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), `node` (`GraphNode`), optional `activeNode` (text), `onSelectEdge` (function returning nothing), and `onStartTransition` (function returning nothing).*

- Filters the graph's edges to items whose from matches the node's ID.
- Filters the graph's edges to items whose to matches `node.id && e.from !== node.id`.
- Calls `(graph.stateType ?? "s")[0].toLowerCase()`.
- Sets the state type to graph.stateType ?? "State.
- Sets the default story to `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title` (falling back to `spec.outli…`).
- Sets the state cond to ``${stateParam}.${graph.statusField} == ${node.id}`` when `graph.statusField`, otherwise `node.predi…`.
- Helper **`scaffoldInvariant()`:**
  - Calls `node.id.replace(/[^A-Za-z0-9]/g, "")`.
  - Calls `uniqueRuleHeading(spec, `${node.label} satisfies its invariant`)`.
  - Sets the def name to ``always${cap(clean)}Holds``.
  - Sets the quint to ``pure def ${defName}(${stateParam}: ${stateType}): bool =\n (${stateCond}) implies …`.
  - Calls `addRuleFromGraph(spec, defaultStory, heading, quint)`.
- Helper **`scaffoldGoal()`:**
  - Calls `node.id.replace(/[^A-Za-z0-9]/g, "")`.
  - Calls `uniqueRuleHeading(spec, `The machine can reach ${node.label}`)`.
  - Sets the def name to ``sometimes${cap(clean)}``.
  - Sets the quint to ``pure def ${defName}(${stateParam}: ${stateType}): bool =\n ${stateCond}``.
  - Calls `addRuleFromGraph(spec, defaultStory, heading, quint)`.
- Renders a layout, composed of `Button`, `Icon`, `InspectorSection`, `EdgeLinkList`, iterating over `node.invariants`.

*Source: [StateGraph.tsx:1097–1200](../../../../../packages/studio/src/page/StateGraph.tsx#L1097-L1200)*

### `TransitionComposer(spec, graph, initialFrom, initialTo, onDraftChange, onClose)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), `initialFrom` (text), `initialTo` (text), `onDraftChange` (function returning nothing), and `onClose` (function returning nothing).*

- Sets the default story to `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title` (falling back to `spec.outli…`).
- Tracks UI state `name` (initially `"transition"`).
- Tracks UI state `sender` (initially `graph.roles[graph.roles.length - 1] ?? ""`).
- Tracks UI state `from` (initially `initialFrom`).
- Tracks UI state `to` (initially `initialTo`).
- Tracks UI state `story` (initially `defaultStory`).
- Tracks UI state `headingOverride` (initially `null`).
- Tracks UI state `guardOverride` (initially `null`).
- Tracks UI state `updateOverride` (initially `null`).
- Sets the state type to graph.stateType ?? "State.
- Calls `stateType[0].toLowerCase()`.
- Sets the clean name to name.trim().replace(/[^A-Za-z0-9_]/g, "") || "transition.
- Calls `cap(cleanName)`.
- Sets the has roles to whether the graph's roles is non-empty.
- Sets the sender parameter to ``, by: ${graph.roleType ?? "Role"}`` when the has roles exists, otherwise "".
- Sets the default heading to ``${sender} can ${cleanName} from ${from} to ${to}`` when the sender exists, otherwise ``${capName} moves fro…`.
- Sets the default guard to `[ ...(hasRoles && sender.trim() ? [`by == ${sender.trim()}`] : []), ...(graph.statu…`.
- Sets the default update to whether `graph.statusField` and `to.trim() ? `{ ...${stateParam}, ${graph.statusField}: ${to.tr…`.
- Sets the heading to the heading override (falling back to the default heading).
- Sets the guard expr to the guard override (falling back to the default guard).
- Sets the update expr to the update override (falling back to the default update).
- Joins `[
    `pure def can${capName}(${stateParam}: ${stateType}${senderParam}): bool =`,
    `  ${guardExpr}`,
    `pure def ${cleanName}(${stateParam}: ${stateType}${senderParam}): ${stateType} =`,
    `  ${updateExpr}`,
  ]` with "\n".
- Joins `[
    `+ ### ${heading}`,
    "+",
    "+ ```quint",
    ...quint.split("\n").map((l) => `+ ${l}`),
    "+ ```",
  ]` with "\n".
- Helper **`updateDraft(next)`** — Delegates to `onDraftChange(next)`.
- Filters `spec.outline.stories.map((s) => s.title.trim())` to items `Boolean`.
- Extracts each item's ID from the graph's nodes.
- Helper **`handleApply()`:**
  - Returns if `!heading.trim()` or the clean name is missing.
  - Calls `addRuleFromGraph(spec, story, heading, quint)`.
  - If the ok exists, calls `onClose()`.
- Renders a `ComposerShell` component, composed of `ComposerField`, `Button`, iterating over `graph.roles`, `nodeIds.slice(0, 5)`, and `storyTitles.slice(0, 4)`.

*Source: [StateGraph.tsx:1202–1365](../../../../../packages/studio/src/page/StateGraph.tsx#L1202-L1365)*

### `StateComposer(spec, graph, onClose)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), and `onClose` (function returning nothing).*

- Sets the default story to `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title` (falling back to `spec.outli…`).
- Tracks UI state `stateName` (initially `"NewState"`).
- Tracks UI state `story` (initially `defaultStory`).
- Tracks UI state `headingOverride` (initially `null`).
- Tracks UI state `invOverride` (initially `null`).
- Calls `cap(stateName.trim().replace(/[^A-Za-z0-9_]/g, "") || "NewState")`.
- Sets the state type to graph.stateType ?? "State.
- Calls `stateType[0].toLowerCase()`.
- Sets the field to graph.statusField ?? "status.
- Sets the heading to the heading override (falling back to ``A ${stateType.toLowerCase()} can be ${cleanState.toLowerCase()}``).
- Sets the inv expr to the inv override (falling back to ``${stateParam}.${field} == ${cleanState}``).
- Sets the quint to ``pure def sometimes${cleanState}(${stateParam}: ${stateType}): bool =\n ${invExpr}``.
- Joins `[`+ ### ${heading}`, "+", "+ ```quint", ...quint.split("\n").map((l) => `+ ${l}`), "+ ```"]` with "\n".
- Helper **`handleApply()`:**
  - Returns if `!heading.trim()`.
  - Sets the prose to ``Introduces the \`${cleanState}\` state in \`${field}\`.``.
  - Calls `addRuleFromGraph(spec, story, heading, quint, prose)`.
  - If the ok exists, calls `onClose()`.
- Renders a `ComposerShell` component, composed of `ComposerField`.

*Source: [StateGraph.tsx:1367–1405](../../../../../packages/studio/src/page/StateGraph.tsx#L1367-L1405)*

### `OverviewInspector(spec, graph, onSelectNode, onSelectEdge)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), `onSelectNode` (function returning nothing), and `onSelectEdge` (function returning nothing).*

Renders a layout, composed of `InspectorSection`, `Button`, `EdgeLinkList`, `RuleLinkList`, iterating over `graph.stateFields` and `graph.nodes`.

*Source: [StateGraph.tsx:1407–1473](../../../../../packages/studio/src/page/StateGraph.tsx#L1407-L1473)*

### `SimulatorDock(graph, sim, stepping, paramDrafts, onParamChange, onStep, onReset)`

--- Live Simulator Dock ----------------------------------------------------------------------------------------

*Accepts props `graph` (`SpecModelGraph`), `sim` (`SimState`), `stepping` (yes/no flag), `paramDrafts` (map from text to text), `onParamChange` (function returning nothing), `onStep` (function returning `vo…`), and `onReset` (function returning nothing).*

- Memoizes `edgeByName` when [graph.edges] changes.
- If the sim is a loading, renders a layout.
- If the sim is an unavailable, renders a layout, with conditional content.
- Sets `{ data, stepCount }` to the sim.
- Filters `(data.enabledEvents ?? [])` to items where `e.allowed`.
- Renders a layout, composed of `Input`, `Button`, `Icon`, `IconButton`, iterating over `scalarParams`.

*Source: [StateGraph.tsx:1477–1568](../../../../../packages/studio/src/page/StateGraph.tsx#L1477-L1568)*

### `defaultInspectorFor(graph, focusNode?, focusEdge?)`

--- Main StateGraph Workspace ----------------------------------------------------------------------------------

*Takes `graph` (optional `SpecModelGraph`), optional `focusNode` (text), and optional `focusEdge` (text); returns `InspectorMode`.*

```mermaid
flowchart TD
    s1(["defaultInspectorFor"])
    s2{"the graph is missing?"}
    s1 --> s2
    s3["Return { kind: overview }"]
    s2 -- "Yes" --> s3
    s4{"the focus edge exists?"}
    s2 --> s4
    s5["Finds the matching item in graph.edges ((e)…"]
    s4 -- "Yes" --> s5
    s6{"the focus node exists?"}
    s4 --> s6
    s7["Finds the matching item in graph.nodes ((n)…"]
    s6 -- "Yes" --> s7
    s8["Set preferred"]
    s6 --> s8
    s9{"the preferred exists?"}
    s8 --> s9
    s10["Return { kind: edge, edgeId: preferred.id }"]
    s9 -- "Yes" --> s10
    s11{"graph.nodes[0]?"}
    s9 --> s11
    s12["Return { kind: node, nodeId: graph.nodes[0]…"]
    s11 -- "Yes" --> s12
    s13(["Return { kind: overview }"])
    s11 --> s13
```

- Returns a `"overview"` record if the graph is missing.
- When the focus edge exists:
  - Finds the entry in the graph's edges whose ID matches `focusEdge || e.name === focusEdge`.
  - Returns a `"edge"` record with `edgeId` if the match exists.
- When the focus node exists:
  - Finds the entry in the graph's nodes whose ID matches the focus node.
  - Returns a `"node"` record with `nodeId` if the match exists.
- Sets the preferred to `graph.edges.find((e) => !e.selfLoop)` (falling back to `graph.edges[0]`).
- Returns a `"edge"` record with `edgeId` if the preferred exists.
- Returns a `"node"` record with `nodeId` when `graph.nodes[0]`, otherwise returns a `"overview"` record.

*Source: [StateGraph.tsx:1572–1586](../../../../../packages/studio/src/page/StateGraph.tsx#L1572-L1586)*

### `StateGraph(spec, graph)`

Interactive state machine view: toolbar, SVG canvas, live simulator dock, and contextual inspector/composer.

*Accepts props `spec` (`Working`) and `graph` (optional `SpecModelGraph`).*

```mermaid
flowchart TD
    s1(["StateGraph"])
    s2["tracks UI state overlays (initially { guards:…"]
    s1 --> s2
    s3["tracks UI state inspectorOpen (initially true)"]
    s2 --> s3
    s4["Set focus key"]
    s3 --> s4
    s5["tracks UI state savedInspector (initially und…"]
    s4 --> s5
    s6["tracks UI state draftEdge (initially undefine…"]
    s5 --> s6
    s7["tracks UI state paramDrafts (initially {})"]
    s6 --> s7
    s8["Set module name"]
    s7 --> s8
    s9["Set is library"]
    s8 --> s9
    s10["useModelSim(moduleName, !isLibrary)"]
    s9 --> s10
    s11["Set inspector"]
    s10 --> s11
    s12["Set setInspector(mode)"]
    s11 --> s12
    s13{"the graph is missing or the graph's project…?"}
    s12 --> s13
    s14["renders a layout, composed of EmptyState, B…"]
    s13 -- "Yes" --> s14
    s15["Set sim"]
    s13 --> s15
    s16["Set active node"]
    s15 --> s16
    s17["Set selected edge ID"]
    s16 --> s17
    s18["Set selected node ID"]
    s17 --> s18
    s19["Set unique transition count"]
    s18 --> s19
    s20["Set openTransitionComposer(from)"]
    s19 --> s20
    s21["Set handleStep(ev)"]
    s20 --> s21
    s22["Set handleReset()"]
    s21 --> s22
    s23["Set selected edge object"]
    s22 --> s23
    s24["Set selected node object"]
    s23 --> s24
    s25["renders a Graph overlays layout, composed of …"]
    s24 --> s25
```

- Tracks UI state `overlays` (initially `{ guards: true, invariants: true, liveness: true }`).
- Tracks UI state `inspectorOpen` (initially `true`).
- Sets the focus key to ``${spec.file}|${S.focusNode ?? ""}|${S.focusEdge ?? ""}``.
- Tracks UI state `savedInspector` (initially `undefined`).
- Tracks UI state `draftEdge` (initially `undefined`).
- Tracks UI state `paramDrafts` (initially `{}`).
- Sets the module name to `graph?.module` (falling back to `S.snap?.specs.find((s) => s.file === spec.file)?.module`).
- Sets the is library to !graph || graph.projectionKind === "library.
- Calls `useModelSim(moduleName, !isLibrary)`.
- Sets the inspector to the saved inspector's mode when the saved inspector's for key is the focus key, otherwise `defaultInspectorFor(gra…`.
- Helper **`setInspector(mode)`** — Calls `setSavedInspector({ forKey: focusKey, mode })`, then if the mode is not a compose-transition, calls `setDraftEdge(undefined)`.
- If the graph is missing or the graph's projection kind is "library", renders a layout, composed of `EmptyState`, `Button`.
- Sets the sim to a `"unavailable"` record when the module name is missing, otherwise `simLoading ? { kind: "loading" } : simData?…`.
- Sets the active node to the sim's data active node when the sim is a ready, otherwise `graph.nodes.find((n) => n.initial)?.id`.
- Sets the selected edge ID to the inspector's edge ID when the inspector is an edge, otherwise nothing (`undefined`).
- Sets the selected node ID to the inspector's node ID when the inspector is a node, otherwise nothing (`undefined`).
- Sets the unique transition count to `new Set(graph.edges.map((e) => e.name)).size`.
- Helper **`openTransitionComposer(from)`:**
  - Sets the start from to from ?? activeNode ?? graph.nodes[0]?.id ?? ".
  - Sets the start to to `graph.nodes.find((n) => n.id !== startFrom)?.id` (falling back to the start from).
  - Calls `setDraftEdge({ name: "transition", from: startFrom, to: startTo, sender: graph.roles[gr…`.
  - Calls `setInspector({ kind: "compose-transition", from: startFrom, to: startTo })`.
  - Calls `setInspectorOpen(true)`.
- Helper **`handleStep(ev)`:**
  - Returns if the module name is missing or the sim is not a ready or the stepping exists.
  - Finds the entry in the graph's edges whose name matches the ev's name.
  - Sets the event payload to `{ ...(ev.sampleEvent ?? { type: ev.name }) }`.
  - Walks through each `p` in `edge?.params ?? []`:
    - Sets the raw to `paramDrafts[`${ev.name}.${p.name}`]`.
    - When the raw is present:
      - When it is an int:
        - Parses the raw as a number.
        - If `n` is finite, updates `eventPayload[p.name] = n`.
      - Otherwise:
        - If it is a str, updates `eventPayload[p.name] = raw`.
  - Reads `void step(eventPayload, ev.sender)`.
- Helper **`handleReset()`:**
  - Returns if the module name is missing.
  - Calls `setParamDrafts({})`.
  - Reads `void reset()`.
- Sets the selected edge object to `graph.edges.find((e) => e.id === selectedEdgeId)` when the selected edge ID exists, otherwise nothing (`undefined`).
- Sets the selected node object to `graph.nodes.find((n) => n.id === selectedNodeId)` when the selected node ID exists, otherwise nothing (`undefined`).
- Renders a "Graph overlays" layout, composed of `Tooltip`, `Icon`, `Button`, `InspectorToggle`, `StateGraphCanvas`, `SimulatorDock`.

*Source: [StateGraph.tsx:1589–1785](../../../../../packages/studio/src/page/StateGraph.tsx#L1589-L1785)*
