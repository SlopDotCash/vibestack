# StateGraph.tsx

*Source: [packages/studio/src/page/StateGraph.tsx](../../../../../packages/studio/src/page/StateGraph.tsx) · TypeScript · rev `ea64e09fe9f1`*

## Types & Contracts

- **`GraphOverlays`** *(interface)* — `guards?: boolean`, `invariants?: boolean`, `liveness?: boolean` · [StateGraph.tsx:10–14](../../../../../packages/studio/src/page/StateGraph.tsx#L10-L14)
- **`DraftEdge`** *(interface)* — `name: string`, `from: string`, `to: string`, `sender?: string` · [StateGraph.tsx:16–21](../../../../../packages/studio/src/page/StateGraph.tsx#L16-L21)
- **`StateGraphCanvasProps`** *(interface)* — `graph: SpecModelGraph`, `activeNode?: string`, `selectedNode?: string`, `selectedEdge?: string`, `highlightTransitions?: string[]`, `showOverlays?: GraphOverlays`, `draftEdge?: DraftEdge`, `onSelectNode?: (nodeId: string) => void`, `onSelectEdge?: (edgeId: string) => void`, `compact?: boolean` · [StateGraph.tsx:23–34](../../../../../packages/studio/src/page/StateGraph.tsx#L23-L34)
- **`Box`** *(interface)* — `x: number`, `y: number`, `w: number`, `h: number` · [StateGraph.tsx:36–41](../../../../../packages/studio/src/page/StateGraph.tsx#L36-L41)
- **`PositionedNode`** *(interface)* — `node: GraphNode` · [StateGraph.tsx:43–45](../../../../../packages/studio/src/page/StateGraph.tsx#L43-L45)
- **`EdgePill`** *(interface)* — `id: string`, `edgeId?: string`, `text: string`, `x: number`, `y: number`, `w: number`, `h: number`, `tone: "default" | "selected" | "liveness" | "draft"` · [StateGraph.tsx:47–56](../../../../../packages/studio/src/page/StateGraph.tsx#L47-L56)
- **`PositionedEdge`** *(interface)* — `id: string`, `edgeIds: string[]`, `path: string`, `tone: "default" | "selected" | "liveness" | "draft"`, `dashed: boolean`, `pills: EdgePill[]` · [StateGraph.tsx:58–65](../../../../../packages/studio/src/page/StateGraph.tsx#L58-L65)
- **`GraphLayout`** *(interface)* — `width: number`, `height: number`, `nodes: PositionedNode[]`, `edges: PositionedEdge[]`, `initialMarker?: { cx: number; cy: number; path: string }` · [StateGraph.tsx:67–73](../../../../../packages/studio/src/page/StateGraph.tsx#L67-L73)
- **`InspectorMode`** *(type)* — { kind: "edge"; edgeId: string } | { kind: "node"; nodeId: string } | { kind: "compose-transition"; from: string; to: string } | { kind: "compose-state" } | { kind: "overview" } · [StateGraph.tsx:75–80](../../../../../packages/studio/src/page/StateGraph.tsx#L75-L80)
- **`SimState`** *(type)* — { kind: "loading" } | { kind: "unavailable"; reason?: string } | { kind: "ready"; data: SimResult; stepCount: number } · [StateGraph.tsx:82–85](../../../../../packages/studio/src/page/StateGraph.tsx#L82-L85)

## Behavior

### `edgeHighlighted(edge, list)`

*Takes `edge` (`GraphEdge`) and `list` (`string[] | undefined`); returns `boolean`.*

Returns false if `!list?.length`, sets the targets to `new Set(list.flatMap((n) => [n, transitionNameFromGuard(n)]))`, and returns whether the targets already contains the edge's name or the edge's guard is present and the targets already contains the edge's guard.

*Source: [StateGraph.tsx:87–91](../../../../../packages/studio/src/page/StateGraph.tsx#L87-L91)*

### `cleanExpr(expr)`

*Takes `expr` (`string`); returns `string`.*

Delegates to `expr .replace(/^not\s*\(\s*([^()]+?)\s*==\s*([^()]+?)\s*\)$/, "$1 != $2") .replace(/\b[…`.

*Source: [StateGraph.tsx:93–99](../../../../../packages/studio/src/page/StateGraph.tsx#L93-L99)*

### `escapeRegExp(s)`

*Takes `s` (`string`); returns `string`.*

Delegates to `s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.

*Source: [StateGraph.tsx:101–103](../../../../../packages/studio/src/page/StateGraph.tsx#L101-L103)*

### `shortGuardSnippet(edge, statusField?)`

*Takes `edge` (`GraphEdge`) and optional `statusField` (`string`); returns `string`.*

- When `edge.condition`:
  - Calls `cleanExpr(edge.condition)`.
  - Delegates to `clip(cond, 14)`.
- Returns "" if the edge's guard expr is missing.
- Sets the status re to `new RegExp(`^\\w+\\.${escapeRegExp(statusField)}\\s*==`)` when the status field exists, otherwise nothing (`undefined`).
- Calls `edge.guardExpr.split(/\s+and\s+/).map((c) => c.trim()).filter((c) => { if (/^by\s*==/.t…`.
- Sets the first to `cleanExpr(clauses[0])` when `clauses[0]`, otherwise "".
- Delegates to `clip(first, 14)`.

*Source: [StateGraph.tsx:105–121](../../../../../packages/studio/src/page/StateGraph.tsx#L105-L121)*

### `formatEdgeLabel(edge, showGuards, statusField?, compactLabel?)`

*Takes `edge` (`GraphEdge`), `showGuards` (`boolean`), optional `statusField` (`string`), and optional `compactLabel` (`boolean`); returns `string`.*

- Sets the parts to `[edge.name]`.
- When the show guards exists:
  - Sets the cond to "" when the compact label exists and the edge's condition is missing, otherwise `shortGuardSnippet(edge, statusField)`.
  - If the cond exists, appends ``[${cond}]`` to the parts.
- If `edge.sender` and the compact label is missing and `parts.join(" ").length + edge.sender.length + 3` is at most 24, appends ``(${edge.sender})`` to the parts.
- Delegates to `parts.join(" ")`.

*Source: [StateGraph.tsx:123–133](../../../../../packages/studio/src/page/StateGraph.tsx#L123-L133)*

### `pillWidth(text)`

*Takes `text` (`string`); returns `number`.*

Delegates to `Math.max(54, Math.ceil(text.length * 7.2 + 20))`.

*Source: [StateGraph.tsx:135–137](../../../../../packages/studio/src/page/StateGraph.tsx#L135-L137)*

### `clipToBox(box, fromX, fromY, toX, toY, pad)`

*Takes `box` (`Box`), `fromX` (`number`), `fromY` (`number`), `toX` (`number`), `toY` (`number`), and `pad` (`number`); returns `[number, number]`.*

- Sets the dx to the to x minus the from x.
- Sets the dy to the to y minus the from y.
- Returns `[fromX, fromY]` if `Math.abs(dx)` is below 0.001 and `Math.abs(dy)` is below 0.001.
- Sets the hw to `box.w / 2 + pad`.
- Sets the hh to `box.h / 2 + pad`.
- Sets the cx to `box.x + box.w / 2`.
- Sets the cy to `box.y + box.h / 2`.
- Sets the tx to `hw / Math.abs(dx)` when `Math.abs(dx)` exceeds 0.001, otherwise the number's positive infinity.
- Sets the ty to `hh / Math.abs(dy)` when `Math.abs(dy)` exceeds 0.001, otherwise the number's positive infinity.
- Calls `Math.min(tx, ty)`.
- Returns `[cx + dx * t, cy + dy * t]`.

*Source: [StateGraph.tsx:139–151](../../../../../packages/studio/src/page/StateGraph.tsx#L139-L151)*

### `segmentHitsBox(x1, y1, x2, y2, box, margin)`

*Takes `x1` (`number`), `y1` (`number`), `x2` (`number`), `y2` (`number`), `box` (`Box`), and `margin` (`number`); returns `boolean`.*

- Sets the minimum x to the box's x minus the margin.
- Sets the maximum x to `box.x + box.w + margin`.
- Sets the minimum y to the box's y minus the margin.
- Sets the maximum y to `box.y + box.h + margin`.
- For let i = 1; i <= 7; i++:
  - Sets the t to `i / 8`.
  - Sets the px to `x1 + (x2 - x1) * t`.
  - Sets the py to `y1 + (y2 - y1) * t`.
  - Returns true if the px is at least the minimum x and the px is at most the maximum x and the py is at least the minimum y and the py is at most the maximum y.
- Returns false.

*Source: [StateGraph.tsx:153–165](../../../../../packages/studio/src/page/StateGraph.tsx#L153-L165)*

### `layoutEnumNodes(graph, showInv, compact)`

*Takes `graph` (`SpecModelGraph`), `showInv` (`boolean`), and `compact` (`boolean`); returns `PositionedNode[]`.*

- Sets `{ nodes, edges }` to the graph.
- Returns an empty list if the nodes' length is missing.
- Sets the w to 158 when the compact exists, otherwise 178.
- Sets the h to `(compact ? 74 : 84)` when the show inv exists, otherwise `(compact ? 50 : 56)`.
- Sets the col step to 304 when the compact exists, otherwise 368.
- Sets the row step to 176 when the compact exists, otherwise 208.
- Sets the out map to `new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set()]))`.
- Sets the in map to `new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set()]))`.
- Walks through each e in the edges:
  - When its from is not its to:
    - Calls `outMap.get(e.from)?.add(e.to)`.
    - Calls `inMap.get(e.to)?.add(e.from)`.
- Sets the init to `nodes.find((n) => n.initial) ?? nodes[0]`.
- Sets the depth to whether `new Map<string, number>([[init.id, 0]])`.
- Sets the queue to `[init.id]`.
- While `queue.length`:
  - Calls `queue.shift()`.
  - Looks up the cur in the depth.
  - Walks through each next in `outMap.get(cur) ?? []`:
    - When the depth does not contain the next:
      - Saves the next in the depth.
      - Appends the next to the queue.
- Calls `Math.max(0, ...depth.values())`.
- Walks through each n in the nodes:
  - If the depth does not contain its ID, saves its ID in the depth.
- Sets the coords to whether `new Map<string, { col: number; row: number }>()`.
- When the nodes' length is at most 3:
  - Calls `nodes.forEach((n, i) => coords.set(n.id, { col: i, row: 0 }))`.
- Otherwise:
  - Sets the used top to whether `new Set<string>()`.
  - Sets the main nodes to an empty list.
  - Walks through each n in the nodes:
    - Looks up its ID in the depth.
    - Sets the outs to `[...(outMap.get(n.id) ?? [])]`.
    - Sets the ins to `[...(inMap.get(n.id) ?? [])]`.
    - Sets the bidir host to whether the d is at least 2 and the outs' length is 1 and `ins.includes(outs[0])` and `depth.get(outs[0])` is `d - …`.
    - When the bidir host exists and the used top does not contain the bidir host:
      - Adds the bidir host to the used top.
      - Saves its ID in the coords.
      - Skips to the next iteration.
    - Sets the returns early to `d >= 2 && outs.length > 0 && outs.every((t) => (depth.get(t) ?? 0) < d - 1)`.
    - When the returns early exists and the ins is non-empty:
      - Sets the avg col to `((depth.get(ins[0]) ?? d - 1) + (depth.get(outs[0]) ?? 0)) / 2`.
      - Saves its ID in the coords.
      - Skips to the next iteration.
    - Appends the n to the main nodes.
  - Sets the by col to whether `new Map<number, GraphNode[]>()`.
  - Walks through each n in the main nodes:
    - Calls `Math.min(depth.get(n.id)!, 3)`.
    - Saves the c in the by col.
  - For each `[col, group]` in `byCol`:
    - Calls `group.forEach((n, idx) => { const row = group.length === 1 ? 0 : idx - (group.length - …`.
- Calls `nodes.map((node) => { const c = coords.get(node.id) ?? { col: 0, row: 0 }; return { nod…`.
- Calls `Math.min(...raw.map((n) => n.x))`.
- Calls `Math.min(...raw.map((n) => n.y))`.
- Sets the pad x to 52 when the compact exists, otherwise 68.
- Sets the pad y to 64 when the compact exists, otherwise 76.
- Delegates to `raw.map((n) => ({ ...n, x: Math.round(n.x - minX + padX), y: Math.round(n.y - minY + pa…`.

*Source: [StateGraph.tsx:167–246](../../../../../packages/studio/src/page/StateGraph.tsx#L167-L246)*

### `layoutProjectedNodes(graph, compact)`

*Takes `graph` (`SpecModelGraph`) and `compact` (`boolean`); returns `PositionedNode[]`.*

- Sets the w to 186 when the compact exists, otherwise 206.
- Sets the h to 72 when the compact exists, otherwise 80.
- Sets the col step to 356 when the compact exists, otherwise 420.
- Sets the row step to 216 when the compact exists, otherwise 244.
- Sets the pad x to 48 when the compact exists, otherwise 64.
- Sets the pad y to 64 when the compact exists, otherwise 76.
- Delegates to `graph.nodes.map((node, i) => ({ node, x: padX + (i % 2) * colStep, y: padY + Math.floor…`.

*Source: [StateGraph.tsx:248–262](../../../../../packages/studio/src/page/StateGraph.tsx#L248-L262)*

### `resolvePillOverlaps(pills, nodes)`

*Takes `pills` (`EdgePill[]`) and `nodes` (`PositionedNode[]`).*

- Sets the pill margin to 8.
- Sets the node margin to 8.
- For let pass = 0; pass < 40; pass++:
  - Sets the moved to false.
  - For let i = 0; i < pills.length; i++:
    - For let j = i + 1; j < pills.length; j++:
      - Sets the a to the entry for the i in pills.
      - Sets the b to the entry for the j in pills.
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
    - Sets the p to the entry for the i in pills.
    - Walks through each n in the nodes:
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

*Takes `d` (`string`), `dx` (`number`), and `dy` (`number`); returns `string`.*

Delegates to `d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x: string, y: string) => `${Numbe…`.

*Source: [StateGraph.tsx:305–307](../../../../../packages/studio/src/page/StateGraph.tsx#L305-L307)*

### `buildRoutedEdges(graph, positioned, opts)`

*Takes `graph` (`SpecModelGraph`), `positioned` (`PositionedNode[]`), and `opts` (`{ showGuards: boolean; showLiveness: boolean; draftEdge?: D…`); returns `PositionedEdge[]`.*

- Sets the node map to `new Map(positioned.map((n) => [n.node.id, n]))`.
- Sets the bundles to whether `new Map<string, GraphEdge[]>()`.
- Walks through each e in the graph's edges:
  - When the node map already contains its from or the node map does not contain its to:
    - Sets the key to whether ``${e.from}--` exceeds `${e.to}``.
    - Saves the key in the bundles.
- Sets the graph cx to `positioned.reduce((s, n) => s + n.x + n.w / 2, 0) / Math.max(1, positioned.length)`.
- Sets the graph cy to `positioned.reduce((s, n) => s + n.y + n.h / 2, 0) / Math.max(1, positioned.length)`.
- Sets the routed to an empty list.
- For each `[key, list]` in `bundles`:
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
    - Calls `positioned.some((n) => n !== fromBox && Math.abs((n.x + n.w / 2) - cx) < fromBox.w * 0.…`.
    - When the blocked above is missing:
      - Sets the y0 to the from box's y.
      - Updates the path to ``M ${cx - 26},${y0} C ${cx - 42},${y0 - 52} ${cx + 42},${y0…`.
      - Updates the lx to `Math.round(cx)`.
      - Updates the ly to `Math.round(y0 - 44)`.
      - Updates the self directory to -1.
    - Otherwise:
      - Sets the y0 to `fromBox.y + fromBox.h`.
      - Calls `positioned.some((n) => n !== fromBox && n.y > fromBox.y && n.x + n.w / 2 < cx)`.
      - Calls `positioned.some((n) => n !== fromBox && n.y > fromBox.y && n.x + n.w / 2 > cx)`.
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
    - Calls `positioned.some((n) => n !== fromBox && n !== toBox && segmentHitsBox(ax, ay, bx, by, n…`.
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
      - Appends `{ id: `${key}#group`, edgeId: list[0].id, text: joined, x: …` to the pills.
  - When `liveEdge?.liveness`:
    - Sets the l text to ``↝ within ${liveEdge.liveness.within}`` when the live edge's liveness within is present, otherwise ``…`.
    - Appends `{ id: `${key}#live`, text: lText, x: lx, y: ly + 26, w: pil…` to the pills.
  - Appends `{ id: key, edgeIds: list.map((e) => e.id), path, tone, dash…` to the routed.
- When `opts.draftEdge` and the node map already contains the opts's draft edge from and the node map already contains the opts's draft edge to:
  - Looks up the opts's draft edge from in the node map.
  - Looks up the opts's draft edge to in the node map.
  - Sets the ax to `f.x + f.w / 2`.
  - Sets the ay to `f.y + f.h / 2`.
  - Sets the bx to `t.x + t.w / 2`.
  - Sets the by to `t.y + t.h / 2`.
  - Sets the label to whether ``+ ${opts.draftEdge.name || "transition"}${opts.draftEdge.sender ? ` (${opts.draftE…`.
  - When the f is the t:
    - Sets the y0 to `f.y + f.h`.
    - Appends `{ id: "__draft__", edgeIds: [], tone: "draft", dashed: true…` to the routed.
  - Otherwise:
    - Calls `Math.max(...positioned.map((n) => n.y + n.h))`.
    - Calls `Math.round((ax + bx) / 2)`.
    - Calls `Math.round(maxY + 104)`.
    - Calls `clipToBox(f, ax, ay, ctrlX, ctrlY, 1)`.
    - Calls `clipToBox(t, bx, by, ctrlX, ctrlY, 5)`.
    - Calls `Math.round(maxY + 48)`.
    - Appends `{ id: "__draft__", edgeIds: [], tone: "draft", dashed: true…` to the routed.
- Calls `resolvePillOverlaps(routed.flatMap((r) => r.pills), positioned)`.
- Returns the routed.

*Source: [StateGraph.tsx:309–454](../../../../../packages/studio/src/page/StateGraph.tsx#L309-L454)*

### `layoutTopology(graph, opts)`

*Takes `graph` (`SpecModelGraph`) and `opts` (`{ showGuards: boolean; draftEdge?: DraftEdge; compact: bool…`); returns `GraphLayout`.*

- Sets the hub to `graph.nodes[0] ?? { id: graph.stateType ?? "State", label: graph.stateType ?? "Stat…`.
- Calls `Math.min(graph.stateFields.length, 6)`.
- Sets the hub w to 196 when `opts.compact`, otherwise 220.
- Calls `Math.max(82, 46 + fieldsCount * 16)`.
- Sets the card w to 164 when `opts.compact`, otherwise 186.
- Sets the card h to 34.
- Sets the gap y to 14.
- Sets the edges list to the graph's edges.
- Calls `Math.ceil(edgesList.length / 2)`.
- Sets the right count to the edges list's length minus the left count.
- Calls `Math.max(1, leftCount, rightCount + (opts.draftEdge ? 1 : 0))`.
- Sets the col height to `maxCol * cardH + Math.max(0, maxCol - 1) * gapY`.
- Calls `Math.max(260, Math.max(hubH, colHeight) + 96)`.
- Sets the width to 640 when `opts.compact`, otherwise 760.
- Calls `Math.round((width - hubW) / 2)`.
- Calls `Math.round((height - hubH) / 2)`.
- Sets the hub box to `{ node: hub, x: hubX, y: hubY, w: hubW, h: hubH }`.
- Sets the positioned edges to an empty list.
- Sets the place column to `(items: GraphEdge[], side: "left" | "right") => { const startY = Math.round((height…`.
- Calls `placeColumn(edgesList.slice(0, leftCount), "left")`.
- Calls `placeColumn(edgesList.slice(leftCount), "right")`.
- When `opts.draftEdge`:
  - Sets the label to whether ``+ ${opts.draftEdge.name || "transition"} · draft``.
  - Calls `Math.max(130, pillWidth(label))`.
  - Calls `Math.round(width / 2)`.
  - Calls `Math.min(height - 26, hubY + hubH + 46)`.
  - Appends `{ id: "__draft__", edgeIds: [], tone: "draft", dashed: true…` to the positioned edges.
- Returns `{ width, height, nodes: [hubBox], edges: positionedEdges, initialMarker: { cx: hubX - 24,…`.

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
- Sets the init node to `shiftedNodes.find((n) => n.node.initial) ?? shiftedNodes[0]`.
- Sets the initial marker to `initNode ? { cx: Math.max(12, initNode.x - 28), cy: Math.round(initNode.y + initNod…`.
- Returns `{ width: Math.round(maxX), height: Math.round(maxY), nodes: shiftedNodes, edges: shiftedE…`.

*Source: [StateGraph.tsx:518–573](../../../../../packages/studio/src/page/StateGraph.tsx#L518-L573)*

### `StateGraphCanvas(graph, activeNode, selectedNode, selectedEdge, highlightTransitions, showOverlays, draftEdge, onSelectNode, onSelectEdge, compact?)`

Deterministic interactive SVG state machine diagram reusable in StateGraph and SplitView.

*Accepts props `graph`, `activeNode`, `selectedNode`, `selectedEdge`, `highlightTransitions`, `showOverlays`, `draftEdge`, `onSelectNode`, `onSelectEdge`, and optional `compact`.*

- Calls `useId().replace(/:/g, "")`.
- Sets the show guards to `showOverlays?.guards ?? true`.
- Sets the show invariants to `showOverlays?.invariants ?? true`.
- Sets the show liveness to `showOverlays?.liveness ?? true`.
- Calls `useMemo( () => graph.nodes.length ? layoutGraph(graph, { showGuards, showInvariants, sh…`.
- Calls `useMemo(() => new Map(graph.edges.map((e) => [e.id, e])), [graph.edges])`.
- If the layout is missing, renders a `EmptyState` component.
- Sets the is highlighted edge ID to `(edgeId: string): boolean => { if (edgeId === selectedEdge) return true; const raw …`.
- Sets the marker for to `(tone: PositionedEdge["tone"]) => tone === "selected" || tone === "draft" ? `url(#$…`.
- Sets the edge stroke to `(tone: PositionedEdge["tone"]) => tone === "selected" || tone === "draft" ? "stroke…`.
- Sets the pill rect class to `(tone: EdgePill["tone"]) => tone === "selected" || tone === "draft" ? "fill-accent …`.
- Sets the pill text class to `(tone: EdgePill["tone"]) => tone === "selected" || tone === "draft" ? "fill-primary…`.
- Renders a "Initial state marker" layout, iterating over `layout.nodes`, `layout.edges`, and `subLines`.

*Source: [StateGraph.tsx:576–786](../../../../../packages/studio/src/page/StateGraph.tsx#L576-L786)*

### `primitiveToString(v, fallback)`

--- Live guard & state formatting helpers ----------------------------------------------------------------------

*Takes `v` and `fallback` (`string`); returns `string`.*

Returns whether the v is a string or the v is a number or `typeof v` is `"boolean" ? String(v) : fa…`.

*Source: [StateGraph.tsx:790–792](../../../../../packages/studio/src/page/StateGraph.tsx#L790-L792)*

### `formatStateCompact(state)`

*Takes `state`; returns `string`.*

Returns JSON.stringify(state) ?? " if the state is missing or the state is not an object or `Array.isArray(state)`, calls `Object.entries(state as Record<string, unknown>)`, and returns ``{ ${entries.map(([k, v]) => `${k}: ${formatStateValue(v, true)}`).join(", ")} }``.

*Source: [StateGraph.tsx:794–798](../../../../../packages/studio/src/page/StateGraph.tsx#L794-L798)*

### `evaluateGuardClause(clause, state, sender, overallAllowed)`

*Takes `clause` (`string`), `state`, `sender` (`string | undefined`), and `overallAllowed` (`boolean | undefined`); returns `{ status: "ok" | "bad" | "unknown"; label: string; }`.*

- Sets the rec to whether the state exists and the state is an object and `!Array.isArray(state) ? (state as Record<stri…`.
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

*Takes `spec` (`Working`) and `key` (`string`); returns `string`.*

- Walks through each story in the spec's outline stories:
  - Walks through each rule in its rules:
    - If `ruleKey(story.title, rule.title)` is the key, delegates to `itemsOf(rule.body).filter((i) => !i.quint).map((i) => i.text).join("\n\n")`.
- Returns "".

*Source: [StateGraph.tsx:848–857](../../../../../packages/studio/src/page/StateGraph.tsx#L848-L857)*

### `uniqueRuleHeading(spec, base)`

*Takes `spec` (`Working`) and `base` (`string`); returns `string`.*

- Sets the existing to `new Set(spec.outline.stories.flatMap((s) => s.rules.map((r) => r.title.trim())))`.
- Returns the base if the existing does not contain the base.
- For let i = 2; i < 100; i++:
  - Sets the candidate to ``${base} (${i})``.
  - Returns the candidate if the existing does not contain the candidate.
- Returns ``${base} (${Date.now()})``.

*Source: [StateGraph.tsx:859–867](../../../../../packages/studio/src/page/StateGraph.tsx#L859-L867)*

### `InspectorSection(label, count?, defaultOpen?, children)`

--- Inspector Sub-Panels ---------------------------------------------------------------------------------------

*Accepts props `label` (`ReactNode`), optional `count` (`number`), optional `defaultOpen` (`boolean`), and `children` (`ReactNode`).*

Renders a `CollapsibleSection` component.

*Source: [StateGraph.tsx:871–873](../../../../../packages/studio/src/page/StateGraph.tsx#L871-L873)*

### `RuleLinkList(file, items, glyph, tone?, showCheck?)`

*Accepts props `file` (`string`), `items` (`{ name: string; ruleKey: string }[]`), `glyph` (`string`), optional `tone` (`string`), and optional `showCheck` (`boolean`).*

Renders a UI section, iterating over `items`.

*Source: [StateGraph.tsx:875–903](../../../../../packages/studio/src/page/StateGraph.tsx#L875-L903)*

### `EdgeLinkList(edges, onSelectEdge, describe, empty?)`

*Accepts props `edges` (`GraphEdge[]`), `onSelectEdge` (`(edgeId: string) => void`), `describe` (`(e: GraphEdge) => string`), and optional `empty` (`string`).*

Returns whether `empty ? <div className="text-xs text-muted-foreground">{empty}</div> : null` if the edges' length is missing, then renders a layout, iterating over `edges`.

*Source: [StateGraph.tsx:905–932](../../../../../packages/studio/src/page/StateGraph.tsx#L905-L932)*

### `ComposerField(id, label, value, onChange, mono?, children?)`

*Accepts props `id` (`string`), `label` (`ReactNode`), `value` (`string`), `onChange` (`(value: string) => void`), optional `mono` (`boolean`), and optional `children` (`ReactNode`).*

Renders a layout, composed of `Label`, `Input`.

*Source: [StateGraph.tsx:934–956](../../../../../packages/studio/src/page/StateGraph.tsx#L934-L956)*

### `ComposerShell(title, file, diffPreview, canApply, onApply, onClose, children)`

*Accepts props `title` (`string`), `file` (`string`), `diffPreview` (`string`), `canApply` (`boolean`), `onApply` (`() => void`), `onClose` (`() => void`), and `children` (`ReactNode`).*

Renders a layout, composed of `IconButton`, `InspectorSection`, `Button`.

*Source: [StateGraph.tsx:958–995](../../../../../packages/studio/src/page/StateGraph.tsx#L958-L995)*

### `EdgeInspector(spec, graph, edge, sim)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), `edge` (`GraphEdge`), and `sim` (`SimState`).*

- Sets the from label to `graph.nodes.find((n) => n.id === edge.from)?.label ?? edge.from`.
- Sets the to label to `graph.nodes.find((n) => n.id === edge.to)?.label ?? edge.to`.
- Calls `ruleProseFor(spec, edge.ruleKey)`.
- Sets the sim ev to `sim.data.enabledEvents?.find((e) => e.name === edge.name)` when the sim is a ready, otherwise `…`.
- Sets the clauses to `edge.guardExpr ? [...new Set(edge.guardExpr.split(/\s+and\s+/).map((c) => c.trim())…`.
- Sets the preserved count to `graph.globalInvariants.length + graph.stepRules.length`.
- Renders a "→" view, composed of `IconButton`, `Markdown`, `InspectorSection`, `Quint`, `RuleLinkList`, iterating over `clauses`.

*Source: [StateGraph.tsx:997–1095](../../../../../packages/studio/src/page/StateGraph.tsx#L997-L1095)*

### `NodeInspector(spec, graph, node, activeNode?, onSelectEdge, onStartTransition)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), `node` (`GraphNode`), optional `activeNode` (`string`), `onSelectEdge` (`(edgeId: string) => void`), and `onStartTransition` (`(from: string) => void`).*

- Calls `graph.edges.filter((e) => e.from === node.id)`.
- Calls `graph.edges.filter((e) => e.to === node.id && e.from !== node.id)`.
- Calls `(graph.stateType ?? "s")[0].toLowerCase()`.
- Sets the state type to graph.stateType ?? "State.
- Sets the default story to `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title ?? spec.outli…`.
- Sets the state cond to ``${stateParam}.${graph.statusField} == ${node.id}`` when `graph.statusField`, otherwise `node.predi…`.
- Sets the scaffold invariant to `() => { const clean = node.id.replace(/[^A-Za-z0-9]/g, ""); const heading = uniqueR…`.
- Sets the scaffold goal to `() => { const clean = node.id.replace(/[^A-Za-z0-9]/g, ""); const heading = uniqueR…`.
- Renders a layout, composed of `Button`, `Icon`, `InspectorSection`, `EdgeLinkList`, iterating over `node.invariants`.

*Source: [StateGraph.tsx:1097–1200](../../../../../packages/studio/src/page/StateGraph.tsx#L1097-L1200)*

### `TransitionComposer(spec, graph, initialFrom, initialTo, onDraftChange, onClose)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), `initialFrom` (`string`), `initialTo` (`string`), `onDraftChange` (`(draft: DraftEdge) => void`), and `onClose` (`() => void`).*

- Sets the default story to `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title ?? spec.outli…`.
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
- Sets the default guard to whether `[ ...(hasRoles && sender.trim() ? [`by == ${sender.trim()}`] : []), ...(graph.statu…`.
- Sets the default update to whether `graph.statusField` and `to.trim() ? `{ ...${stateParam}, ${graph.statusField}: ${to.tr…`.
- Sets the heading to `headingOverride ?? defaultHeading`.
- Sets the guard expr to `guardOverride ?? defaultGuard`.
- Sets the update expr to `updateOverride ?? defaultUpdate`.
- Calls `[ `pure def can${capName}(${stateParam}: ${stateType}${senderParam}): bool =`, ` ${guar…`.
- Calls `[ `+ ### ${heading}`, "+", "+ ```quint", ...quint.split("\n").map((l) => `+ ${l}`), "+ …`.
- Sets the update draft to `(next: DraftEdge) => onDraftChange(next)`.
- Calls `spec.outline.stories.map((s) => s.title.trim()).filter(Boolean)`.
- Calls `graph.nodes.map((n) => n.id)`.
- Sets the handle apply to `() => { if (!heading.trim() || !cleanName) return; const ok = addRuleFromGraph(spec…`.
- Renders a `ComposerShell` component, composed of `ComposerField`, `Button`, iterating over `graph.roles`, `nodeIds.slice(0, 5)`, and `storyTitles.slice(0, 4)`.

*Source: [StateGraph.tsx:1202–1365](../../../../../packages/studio/src/page/StateGraph.tsx#L1202-L1365)*

### `StateComposer(spec, graph, onClose)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), and `onClose` (`() => void`).*

- Sets the default story to `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title ?? spec.outli…`.
- Tracks UI state `stateName` (initially `"NewState"`).
- Tracks UI state `story` (initially `defaultStory`).
- Tracks UI state `headingOverride` (initially `null`).
- Tracks UI state `invOverride` (initially `null`).
- Calls `cap(stateName.trim().replace(/[^A-Za-z0-9_]/g, "") || "NewState")`.
- Sets the state type to graph.stateType ?? "State.
- Calls `stateType[0].toLowerCase()`.
- Sets the field to graph.statusField ?? "status.
- Sets the heading to `headingOverride ?? `A ${stateType.toLowerCase()} can be ${cleanState.toLowerCase()}``.
- Sets the inv expr to `invOverride ?? `${stateParam}.${field} == ${cleanState}``.
- Sets the quint to ``pure def sometimes${cleanState}(${stateParam}: ${stateType}): bool =\n ${invExpr}``.
- Calls `[`+ ### ${heading}`, "+", "+ ```quint", ...quint.split("\n").map((l) => `+ ${l}`), "+ `…`.
- Sets the handle apply to `() => { if (!heading.trim()) return; const prose = `Introduces the \`${cleanState}\…`.
- Renders a `ComposerShell` component, composed of `ComposerField`.

*Source: [StateGraph.tsx:1367–1405](../../../../../packages/studio/src/page/StateGraph.tsx#L1367-L1405)*

### `OverviewInspector(spec, graph, onSelectNode, onSelectEdge)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), `onSelectNode` (`(id: string) => void`), and `onSelectEdge` (`(id: string) => void`).*

Renders a layout, composed of `InspectorSection`, `Button`, `EdgeLinkList`, `RuleLinkList`, iterating over `graph.stateFields` and `graph.nodes`.

*Source: [StateGraph.tsx:1407–1473](../../../../../packages/studio/src/page/StateGraph.tsx#L1407-L1473)*

### `SimulatorDock(graph, sim, stepping, paramDrafts, onParamChange, onStep, onReset)`

--- Live Simulator Dock ----------------------------------------------------------------------------------------

*Accepts props `graph` (`SpecModelGraph`), `sim` (`SimState`), `stepping` (`boolean`), `paramDrafts` (`Record<string, string>`), `onParamChange` (`(key: string, value: string) => void`), `onStep` (`(ev: NonNullable<SimResult["enabledEvents"]>[number]) => vo…`), and `onReset` (`() => void`).*

- Calls `useMemo(() => new Map(graph.edges.map((e) => [e.name, e])), [graph.edges])`.
- If the sim is a loading, renders a layout.
- If the sim is an unavailable, renders a layout, with conditional content.
- Sets `{ data, stepCount }` to the sim.
- Calls `(data.enabledEvents ?? []).filter((e) => e.allowed)`.
- Renders a layout, composed of `Input`, `Button`, `Icon`, `IconButton`, iterating over `scalarParams`.

*Source: [StateGraph.tsx:1477–1568](../../../../../packages/studio/src/page/StateGraph.tsx#L1477-L1568)*

### `defaultInspectorFor(graph, focusNode?, focusEdge?)`

--- Main StateGraph Workspace ----------------------------------------------------------------------------------

*Takes `graph` (`SpecModelGraph | undefined`), optional `focusNode` (`string`), and optional `focusEdge` (`string`); returns `InspectorMode`.*

- Returns `{ kind: "overview" }` if the graph is missing.
- When the focus edge exists:
  - Finds the entry in the graph's edges whose ID matches `focusEdge || e.name === focusEdge`.
  - Returns `{ kind: "edge", edgeId: match.id }` if the match exists.
- When the focus node exists:
  - Finds the entry in the graph's nodes whose ID matches the focus node.
  - Returns `{ kind: "node", nodeId: match.id }` if the match exists.
- Sets the preferred to `graph.edges.find((e) => !e.selfLoop) ?? graph.edges[0]`.
- Returns `{ kind: "edge", edgeId: preferred.id }` if the preferred exists.
- Returns `{ kind: "node", nodeId: graph.nodes[0].id }` when `graph.nodes[0]`, otherwise returns `{ kind: "overview" }`.

*Source: [StateGraph.tsx:1572–1586](../../../../../packages/studio/src/page/StateGraph.tsx#L1572-L1586)*

### `StateGraph(spec, graph)`

Interactive state machine view: toolbar, SVG canvas, live simulator dock, and contextual inspector/composer.

*Accepts props `spec` (`Working`) and `graph` (`SpecModelGraph | undefined`).*

- Tracks UI state `overlays` (initially `{ guards: true, invariants: true, liveness: true }`).
- Tracks UI state `inspectorOpen` (initially `true`).
- Sets the focus key to ``${spec.file}|${S.focusNode ?? ""}|${S.focusEdge ?? ""}``.
- Tracks UI state `savedInspector` (initially `undefined`).
- Tracks UI state `draftEdge` (initially `undefined`).
- Tracks UI state `paramDrafts` (initially `{}`).
- Sets the module name to `graph?.module ?? S.snap?.specs.find((s) => s.file === spec.file)?.module`.
- Sets the is library to !graph || graph.projectionKind === "library.
- Calls `useModelSim(moduleName, !isLibrary)`.
- Sets the inspector to the saved inspector's mode when the saved inspector's for key is the focus key, otherwise `defaultInspectorFor(gra…`.
- Sets the set inspector to `(mode: InspectorMode) => { setSavedInspector({ forKey: focusKey, mode }); if (mode.…`.
- If the graph is missing or the graph's projection kind is "library", renders a layout, composed of `EmptyState`, `Button`.
- Sets the sim to `{ kind: "unavailable" }` when the module name is missing, otherwise `simLoading ? { kind: "loading" } : simData?…`.
- Sets the active node to the sim's data active node when the sim is a ready, otherwise `graph.nodes.find((n) => n.initial)?.id`.
- Sets the selected edge ID to the inspector's edge ID when the inspector is an edge, otherwise nothing (`undefined`).
- Sets the selected node ID to the inspector's node ID when the inspector is a node, otherwise nothing (`undefined`).
- Sets the unique transition count to `new Set(graph.edges.map((e) => e.name)).size`.
- Sets the open transition composer to `(from?: string) => { const startFrom = from ?? activeNode ?? graph.nodes[0]?.id ?? …`.
- Sets the handle step to `(ev: NonNullable<SimResult["enabledEvents"]>[number]) => { if (!moduleName || sim.k…`.
- Sets the handle reset to `() => { if (!moduleName) return; setParamDrafts({}); void reset(); }`.
- Sets the selected edge object to `graph.edges.find((e) => e.id === selectedEdgeId)` when the selected edge ID exists, otherwise nothing (`undefined`).
- Sets the selected node object to `graph.nodes.find((n) => n.id === selectedNodeId)` when the selected node ID exists, otherwise nothing (`undefined`).
- Renders a "Graph overlays" layout, composed of `Tooltip`, `Icon`, `Button`, `InspectorToggle`, `StateGraphCanvas`, `SimulatorDock`.

*Source: [StateGraph.tsx:1589–1785](../../../../../packages/studio/src/page/StateGraph.tsx#L1589-L1785)*
