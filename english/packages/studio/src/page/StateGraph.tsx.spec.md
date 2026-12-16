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
- **`InspectorMode`** *(type)* — | { kind: "edge"; edgeId: string } | { kind: "node"; nodeId: string } | { kind: "compose-transition"; from: string; to:… · [StateGraph.tsx:75–80](../../../../../packages/studio/src/page/StateGraph.tsx#L75-L80)
- **`SimState`** *(type)* — | { kind: "loading" } | { kind: "unavailable"; reason?: string } | { kind: "ready"; data: SimResult; stepCount: number } · [StateGraph.tsx:82–85](../../../../../packages/studio/src/page/StateGraph.tsx#L82-L85)

## Behavior

### `edgeHighlighted(edge, list)`

*Takes `edge: GraphEdge`, `list: string[] | undefined`; returns `boolean`.*

Returns `false` if `!list?.length`, computes `targets` as `new Set(list.flatMap((n) => [n, transitionNameFromGuard(n)]))`, and returns `targets.has(edge.name) || (edge.guard !== undefined && targets.has(edge.guard))`.

*Source: [StateGraph.tsx:87–91](../../../../../packages/studio/src/page/StateGraph.tsx#L87-L91)*

### `cleanExpr(expr)`

*Takes `expr: string`; returns `string`.*

Returns the result of `expr .replace(/^not\s*\(\s*([^()]+?)\s*==\s*([^()]+?)\s*\)$/, "$1 != $2") .replace(/\b[…`.

*Source: [StateGraph.tsx:93–99](../../../../../packages/studio/src/page/StateGraph.tsx#L93-L99)*

### `escapeRegExp(s)`

*Takes `s: string`; returns `string`.*

Returns the result of `s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.

*Source: [StateGraph.tsx:101–103](../../../../../packages/studio/src/page/StateGraph.tsx#L101-L103)*

### `shortGuardSnippet(edge, statusField?)`

*Takes `edge: GraphEdge`, `statusField: string`; returns `string`.*

- **If** `edge.condition`:
  - Calls `cleanExpr(edge.condition)` (as `cond`).
  - Returns the result of `clip(cond, 14)`.
- Returns `""` if `edge.guardExpr` is missing or false.
- Computes `statusRe` as `statusField ? new RegExp(`^\\w+\\.${escapeRegExp(statusField)}\\s*==`) : undefined`.
- Calls `edge.guardExpr.split(/\s+and\s+/).map((c) => c.trim()).filter((c) => { if (/^by\s*==/.t…` (as `clauses`).
- Computes `first` as `clauses[0] ? cleanExpr(clauses[0]) : ""`.
- Returns the result of `clip(first, 14)`.

*Source: [StateGraph.tsx:105–121](../../../../../packages/studio/src/page/StateGraph.tsx#L105-L121)*

### `formatEdgeLabel(edge, showGuards, statusField?, compactLabel)`

*Takes `edge: GraphEdge`, `showGuards: boolean`, `statusField: string`, `compactLabel: boolean`; returns `string`.*

- Computes `parts` as `[edge.name]`.
- **If** `showGuards`:
  - Computes `cond` as `compactLabel && !edge.condition ? "" : shortGuardSnippet(edge, statusField)`.
  - If `cond`, calls `parts.push(`[${cond}]`)`.
- If `edge.sender` and `compactLabel` is missing or false and `parts.join(" ").length + edge.sender.length + 3` is at most `24`, calls `parts.push(`(${edge.sender})`)`.
- Returns the result of `parts.join(" ")`.

*Source: [StateGraph.tsx:123–133](../../../../../packages/studio/src/page/StateGraph.tsx#L123-L133)*

### `pillWidth(text)`

*Takes `text: string`; returns `number`.*

Returns the result of `Math.max(54, Math.ceil(text.length * 7.2 + 20))`.

*Source: [StateGraph.tsx:135–137](../../../../../packages/studio/src/page/StateGraph.tsx#L135-L137)*

### `clipToBox(box, fromX, fromY, toX, toY, pad)`

*Takes `box: Box`, `fromX: number`, `fromY: number`, `toX: number`, `toY: number`, `pad: number`; returns `[number, number]`.*

- Computes `dx` as `toX - fromX`.
- Computes `dy` as `toY - fromY`.
- Returns `[fromX, fromY]` if `Math.abs(dx)` is below `0.001` and `Math.abs(dy)` is below `0.001`.
- Computes `hw` as `box.w / 2 + pad`.
- Computes `hh` as `box.h / 2 + pad`.
- Computes `cx` as `box.x + box.w / 2`.
- Computes `cy` as `box.y + box.h / 2`.
- Computes `tx` as `Math.abs(dx) > 0.001 ? hw / Math.abs(dx) : Number.POSITIVE_INFINITY`.
- Computes `ty` as `Math.abs(dy) > 0.001 ? hh / Math.abs(dy) : Number.POSITIVE_INFINITY`.
- Calls `Math.min(tx, ty)` (as `t`).
- Returns `[cx + dx * t, cy + dy * t]`.

*Source: [StateGraph.tsx:139–151](../../../../../packages/studio/src/page/StateGraph.tsx#L139-L151)*

### `segmentHitsBox(x1, y1, x2, y2, box, margin)`

*Takes `x1: number`, `y1: number`, `x2: number`, `y2: number`, `box: Box`, `margin: number`; returns `boolean`.*

- Computes `minX` as `box.x - margin`.
- Computes `maxX` as `box.x + box.w + margin`.
- Computes `minY` as `box.y - margin`.
- Computes `maxY` as `box.y + box.h + margin`.
- **For let i = 1; i <= 7; i++:**
  - Computes `t` as `i / 8`.
  - Computes `px` as `x1 + (x2 - x1) * t`.
  - Computes `py` as `y1 + (y2 - y1) * t`.
  - Returns `true` if `px` is at least `minX` and `px` is at most `maxX` and `py` is at least `minY` and `py` is at most `maxY`.
- Returns `false`.

*Source: [StateGraph.tsx:153–165](../../../../../packages/studio/src/page/StateGraph.tsx#L153-L165)*

### `layoutEnumNodes(graph, showInv, compact)`

*Takes `graph: SpecModelGraph`, `showInv: boolean`, `compact: boolean`; returns `PositionedNode[]`.*

- Computes `{ nodes, edges }` as `graph`.
- Returns `[]` if `nodes.length` is missing or false.
- Computes `w` as `compact ? 158 : 178`.
- Computes `h` as `showInv ? (compact ? 74 : 84) : (compact ? 50 : 56)`.
- Computes `colStep` as `compact ? 304 : 368`.
- Computes `rowStep` as `compact ? 176 : 208`.
- Computes `outMap` as `new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set()]))`.
- Computes `inMap` as `new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set()]))`.
- **For const e of edges:**
  - If `e.from` is `e.to`, reads `continue;`.
  - Calls `outMap.get(e.from)?.add(e.to)`.
  - Calls `inMap.get(e.to)?.add(e.from)`.
- Computes `init` as `nodes.find((n) => n.initial) ?? nodes[0]`.
- Computes `depth` as `new Map<string, number>([[init.id, 0]])`.
- Computes `queue` as `[init.id]`.
- **For queue.length:**
  - Calls `queue.shift()` (as `cur`).
  - Calls `depth.get(cur)` (as `d`).
  - **For const next of outMap.get(cur) ?? []:**
    - **If** `depth` does not contain `next`:
      - Saves `next` in `depth`.
      - Calls `queue.push(next)`.
- Calls `Math.max(0, ...depth.values())` (as `maxD`).
- **For const n of nodes:**
  - If `depth` does not contain `n.id`, saves `n.id` in `depth`.
- Computes `coords` as `new Map<string, { col: number; row: number }>()`.
- **If** `nodes.length` is at most `3`:
  - Calls `nodes.forEach((n, i) => coords.set(n.id, { col: i, row: 0 }))`.
- **Otherwise:**
  - Computes `usedTop` as `new Set<string>()`.
  - Computes `mainNodes` as `[]`.
  - **For const n of nodes:**
    - Calls `depth.get(n.id)` (as `d`).
    - Computes `outs` as `[...(outMap.get(n.id) ?? [])]`.
    - Computes `ins` as `[...(inMap.get(n.id) ?? [])]`.
    - Computes `bidirHost` as `d >= 2 && outs.length === 1 && ins.includes(outs[0]) && depth.get(outs[0]) === d - …`.
    - **If** `bidirHost` and `usedTop` does not contain `bidirHost`:
      - Calls `usedTop.add(bidirHost)`.
      - Saves `n.id` in `coords`.
      - Reads `continue;`.
    - Computes `returnsEarly` as `d >= 2 && outs.length > 0 && outs.every((t) => (depth.get(t) ?? 0) < d - 1)`.
    - **If** `returnsEarly` and `ins` is non-empty:
      - Computes `avgCol` as `((depth.get(ins[0]) ?? d - 1) + (depth.get(outs[0]) ?? 0)) / 2`.
      - Saves `n.id` in `coords`.
      - Reads `continue;`.
    - Calls `mainNodes.push(n)`.
  - Computes `byCol` as `new Map<number, GraphNode[]>()`.
  - **For const n of mainNodes:**
    - Calls `Math.min(depth.get(n.id)!, 3)` (as `c`).
    - Saves `c` in `byCol`.
  - **For const [col, group] of byCol:**
    - Calls `group.forEach((n, idx) => { const row = group.length === 1 ? 0 : idx - (group.length - …`.
- Calls `nodes.map((node) => { const c = coords.get(node.id) ?? { col: 0, row: 0 }; return { nod…` (as `raw`).
- Calls `Math.min(...raw.map((n) => n.x))` (as `minX`).
- Calls `Math.min(...raw.map((n) => n.y))` (as `minY`).
- Computes `padX` as `compact ? 52 : 68`.
- Computes `padY` as `compact ? 64 : 76`.
- Returns the result of `raw.map((n) => ({ ...n, x: Math.round(n.x - minX + padX), y: Math.round(n.y - minY + pa…`.

*Source: [StateGraph.tsx:167–246](../../../../../packages/studio/src/page/StateGraph.tsx#L167-L246)*

### `layoutProjectedNodes(graph, compact)`

*Takes `graph: SpecModelGraph`, `compact: boolean`; returns `PositionedNode[]`.*

- Computes `w` as `compact ? 186 : 206`.
- Computes `h` as `compact ? 72 : 80`.
- Computes `colStep` as `compact ? 356 : 420`.
- Computes `rowStep` as `compact ? 216 : 244`.
- Computes `padX` as `compact ? 48 : 64`.
- Computes `padY` as `compact ? 64 : 76`.
- Returns the result of `graph.nodes.map((node, i) => ({ node, x: padX + (i % 2) * colStep, y: padY + Math.floor…`.

*Source: [StateGraph.tsx:248–262](../../../../../packages/studio/src/page/StateGraph.tsx#L248-L262)*

### `resolvePillOverlaps(pills, nodes)`

*Takes `pills: EdgePill[]`, `nodes: PositionedNode[]`.*

- Computes `pillMargin` as `8`.
- Computes `nodeMargin` as `8`.
- **For let pass = 0; pass < 40; pass++:**
  - Computes `moved` as `false`.
  - **For let i = 0; i < pills.length; i++:**
    - **For let j = i + 1; j < pills.length; j++:**
      - Computes `a` as `pills[i]`.
      - Computes `b` as `pills[j]`.
      - Computes `ox` as `(a.w + b.w) / 2 + pillMargin - Math.abs(a.x - b.x)`.
      - Computes `oy` as `(a.h + b.h) / 2 + pillMargin - Math.abs(a.y - b.y)`.
      - **If** `ox` exceeds `0` and `oy` exceeds `0`:
        - **If** `ox` is below `oy * 0.7`:
          - Computes `shift` as `Math.ceil(ox / 2) + 1`.
          - **If** `a.x` is at most `b.x`:
            - Updates `a.x -= shift`.
            - Updates `b.x += shift`.
          - **Otherwise:**
            - Updates `a.x += shift`.
            - Updates `b.x -= shift`.
        - **Otherwise:**
          - Computes `shift` as `Math.ceil(oy / 2) + 1`.
          - **If** `a.y` is at most `b.y`:
            - Updates `a.y -= shift`.
            - Updates `b.y += shift`.
          - **Otherwise:**
            - Updates `a.y += shift`.
            - Updates `b.y -= shift`.
        - Updates `moved = true`.
    - Computes `p` as `pills[i]`.
    - **For const n of nodes:**
      - Computes `nx` as `n.x + n.w / 2`.
      - Computes `ny` as `n.y + n.h / 2`.
      - Computes `ox` as `(p.w + n.w) / 2 + nodeMargin - Math.abs(p.x - nx)`.
      - Computes `oy` as `(p.h + n.h) / 2 + nodeMargin - Math.abs(p.y - ny)`.
      - **If** `ox` exceeds `0` and `oy` exceeds `0`:
        - **If** `oy` is at most `ox`:
          - Updates `p.y += p.y <= ny ? -(oy + 3) : oy + 3`.
        - **Otherwise:**
          - Updates `p.x += p.x <= nx ? -(ox + 3) : ox + 3`.
        - Updates `moved = true`.
  - If `moved` is missing or false, reads `break;`.

*Source: [StateGraph.tsx:264–303](../../../../../packages/studio/src/page/StateGraph.tsx#L264-L303)*

### `translateSvgPath(d, dx, dy)`

*Takes `d: string`, `dx: number`, `dy: number`; returns `string`.*

Returns the result of `d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x: string, y: string) => `${Numbe…`.

*Source: [StateGraph.tsx:305–307](../../../../../packages/studio/src/page/StateGraph.tsx#L305-L307)*

### `buildRoutedEdges(graph, positioned, opts)`

*Takes `graph: SpecModelGraph`, `positioned: PositionedNode[]`, `opts: { showGuards: boolean; showLiveness: boolean; d…`; returns `PositionedEdge[]`.*

- Computes `nodeMap` as `new Map(positioned.map((n) => [n.node.id, n]))`.
- Computes `bundles` as `new Map<string, GraphEdge[]>()`.
- **For const e of graph.edges:**
  - If `nodeMap` does not contain `e.from` or `nodeMap` does not contain `e.to`, reads `continue;`.
  - Computes `key` as ``${e.from}-->${e.to}``.
  - Saves `key` in `bundles`.
- Computes `graphCx` as `positioned.reduce((s, n) => s + n.x + n.w / 2, 0) / Math.max(1, positioned.length)`.
- Computes `graphCy` as `positioned.reduce((s, n) => s + n.y + n.h / 2, 0) / Math.max(1, positioned.length)`.
- Computes `routed` as `[]`.
- **For const [key, list] of bundles:**
  - Calls `nodeMap.get(list[0].from)` (as `fromBox`).
  - Calls `nodeMap.get(list[0].to)` (as `toBox`).
  - Computes `isSelf` as `fromBox === toBox`.
  - Computes `hasReverse` as `!isSelf && bundles.has(`${list[0].to}-->${list[0].from}`)`.
  - Computes `liveEdge` as `opts.showLiveness ? list.find((e) => e.liveness) : undefined`.
  - Computes `tone` as `liveEdge ? "liveness" : "default"`.
  - Calls `Boolean(liveEdge)` (as `dashed`).
  - Computes `path` as `undefined`.
  - Computes `lx` as `undefined`.
  - Computes `ly` as `undefined`.
  - Computes `selfDir` as `-1`.
  - **If** `isSelf`:
    - Computes `cx` as `fromBox.x + fromBox.w / 2`.
    - Calls `positioned.some((n) => n !== fromBox && Math.abs((n.x + n.w / 2) - cx) < fromBox.w * 0.…` (as `blockedAbove`).
    - **If** `blockedAbove` is missing or false:
      - Computes `y0` as `fromBox.y`.
      - Updates `path = `M ${cx - 26},${y0} C ${cx - 42},${y0 - 52} ${cx + 42},${y0…`.
      - Updates `lx = Math.round(cx)`.
      - Updates `ly = Math.round(y0 - 44)`.
      - Updates `selfDir = -1`.
    - **Otherwise:**
      - Computes `y0` as `fromBox.y + fromBox.h`.
      - Calls `positioned.some((n) => n !== fromBox && n.y > fromBox.y && n.x + n.w / 2 < cx)` (as `hasBottomLeft`).
      - Calls `positioned.some((n) => n !== fromBox && n.y > fromBox.y && n.x + n.w / 2 > cx)` (as `hasBottomRight`).
      - Computes `shiftRight` as `hasBottomLeft && !hasBottomRight ? 38 : 0`.
      - Computes `ax` as `cx + shiftRight * 0.5`.
      - Updates `path = `M ${Math.round(ax - 24)},${y0} C ${Math.round(ax - 32)},${…`.
      - Updates `lx = Math.round(cx + shiftRight)`.
      - Updates `ly = Math.round(y0 + 46)`.
      - Updates `selfDir = 1`.
  - **Otherwise:**
    - Computes `ax` as `fromBox.x + fromBox.w / 2`.
    - Computes `ay` as `fromBox.y + fromBox.h / 2`.
    - Computes `bx` as `toBox.x + toBox.w / 2`.
    - Computes `by` as `toBox.y + toBox.h / 2`.
    - Computes `dx` as `bx - ax`.
    - Computes `dy` as `by - ay`.
    - Computes `dist` as `Math.hypot(dx, dy) || 1`.
    - Computes `nx` as `-dy / dist`.
    - Computes `ny` as `dx / dist`.
    - Calls `positioned.some((n) => n !== fromBox && n !== toBox && segmentHitsBox(ax, ay, bx, by, n…` (as `hitsOther`).
    - Computes `bow` as `0`.
    - **If** `hasReverse`:
      - Updates `bow = 48`.
    - **Otherwise:**
      - **If** `hitsOther`:
        - Computes `mx` as `(ax + bx) / 2`.
        - Computes `my` as `(ay + by) / 2`.
        - Computes `side` as `(mx - graphCx) * nx + (my - graphCy) * ny >= 0 ? 1 : -1`.
        - Updates `bow = 78 * side`.
      - **Otherwise:**
        - If `Math.abs(dx)` exceeds `40` and `Math.abs(dy)` exceeds `40`, updates `bow = 26`.
    - Computes `ctrlX` as `(ax + bx) / 2 + nx * bow`.
    - Computes `ctrlY` as `(ay + by) / 2 + ny * bow`.
    - Calls `clipToBox(fromBox, ax, ay, ctrlX, ctrlY, 1)` (as `[sx, sy]`).
    - Calls `clipToBox(toBox, bx, by, ctrlX, ctrlY, 5)` (as `[ex, ey]`).
    - Updates `path = Math.abs(bow) < 1 ? `M ${Math.round(sx)},${Math.round(sy)} …`.
    - Computes `apexX` as `0.25 * sx + 0.5 * ctrlX + 0.25 * ex`.
    - Computes `apexY` as `0.25 * sy + 0.5 * ctrlY + 0.25 * ey`.
    - Computes `push` as `hasReverse ? 16 : Math.abs(bow) < 1 ? 0 : 10`.
    - Updates `lx = Math.round(apexX + nx * push)`.
    - Updates `ly = Math.round(apexY + ny * push)`.
  - Computes `pills` as `[]`.
  - **If** `isSelf` and `list.length` is at most `3`:
    - Calls `list.forEach((e, idx) => { const text = formatEdgeLabel(e, opts.showGuards, graph.statu…`.
  - **Otherwise:**
    - **If** `list.length` is at most `2`:
      - Calls `list.forEach((e, idx) => { const text = formatEdgeLabel(e, opts.showGuards, graph.statu…`.
    - **Otherwise:**
      - Computes `joined` as ``${list.slice(0, 2).map((e) => e.name).join(" · ")} +${list.length - 2}``.
      - Calls `pills.push({ id: `${key}#group`, edgeId: list[0].id, text: joined, x: lx, y: ly, w: pil…`.
  - **If** `liveEdge?.liveness`:
    - Computes `lText` as `liveEdge.liveness.within !== undefined ? `↝ within ${liveEdge.liveness.within}` : `…`.
    - Calls `pills.push({ id: `${key}#live`, text: lText, x: lx, y: ly + 26, w: pillWidth(lText), h:…`.
  - Calls `routed.push({ id: key, edgeIds: list.map((e) => e.id), path, tone, dashed, pills })`.
- **If** `opts.draftEdge` and `nodeMap` already contains `opts.draftEdge.from` and `nodeMap` already contains `opts.draftEdge.to`:
  - Calls `nodeMap.get(opts.draftEdge.from)` (as `f`).
  - Calls `nodeMap.get(opts.draftEdge.to)` (as `t`).
  - Computes `ax` as `f.x + f.w / 2`.
  - Computes `ay` as `f.y + f.h / 2`.
  - Computes `bx` as `t.x + t.w / 2`.
  - Computes `by` as `t.y + t.h / 2`.
  - Computes `label` as ``+ ${opts.draftEdge.name || "transition"}${opts.draftEdge.sender ? ` (${opts.draftE…`.
  - **If** `f` is `t`:
    - Computes `y0` as `f.y + f.h`.
    - Calls `routed.push({ id: "__draft__", edgeIds: [], tone: "draft", dashed: true, path: `M ${ax …`.
  - **Otherwise:**
    - Calls `Math.max(...positioned.map((n) => n.y + n.h))` (as `maxY`).
    - Calls `Math.round((ax + bx) / 2)` (as `ctrlX`).
    - Calls `Math.round(maxY + 104)` (as `ctrlY`).
    - Calls `clipToBox(f, ax, ay, ctrlX, ctrlY, 1)` (as `[sx, sy]`).
    - Calls `clipToBox(t, bx, by, ctrlX, ctrlY, 5)` (as `[ex, ey]`).
    - Calls `Math.round(maxY + 48)` (as `py`).
    - Calls `routed.push({ id: "__draft__", edgeIds: [], tone: "draft", dashed: true, path: `M ${Mat…`.
- Calls `resolvePillOverlaps(routed.flatMap((r) => r.pills), positioned)`.
- Returns `routed`.

*Source: [StateGraph.tsx:309–454](../../../../../packages/studio/src/page/StateGraph.tsx#L309-L454)*

### `layoutTopology(graph, opts)`

*Takes `graph: SpecModelGraph`, `opts: { showGuards: boolean; draftEdge?: DraftEdge; c…`; returns `GraphLayout`.*

- Computes `hub` as `graph.nodes[0] ?? { id: graph.stateType ?? "State", label: graph.stateType ?? "Stat…`.
- Calls `Math.min(graph.stateFields.length, 6)` (as `fieldsCount`).
- Computes `hubW` as `opts.compact ? 196 : 220`.
- Calls `Math.max(82, 46 + fieldsCount * 16)` (as `hubH`).
- Computes `cardW` as `opts.compact ? 164 : 186`.
- Computes `cardH` as `34`.
- Computes `gapY` as `14`.
- Computes `edgesList` as `graph.edges`.
- Calls `Math.ceil(edgesList.length / 2)` (as `leftCount`).
- Computes `rightCount` as `edgesList.length - leftCount`.
- Calls `Math.max(1, leftCount, rightCount + (opts.draftEdge ? 1 : 0))` (as `maxCol`).
- Computes `colHeight` as `maxCol * cardH + Math.max(0, maxCol - 1) * gapY`.
- Calls `Math.max(260, Math.max(hubH, colHeight) + 96)` (as `height`).
- Computes `width` as `opts.compact ? 640 : 760`.
- Calls `Math.round((width - hubW) / 2)` (as `hubX`).
- Calls `Math.round((height - hubH) / 2)` (as `hubY`).
- Computes `hubBox` as `{ node: hub, x: hubX, y: hubY, w: hubW, h: hubH }`.
- Computes `positionedEdges` as `[]`.
- Computes `placeColumn` as `(items: GraphEdge[], side: "left" | "right") => { const startY = Math.round((height…`.
- Calls `placeColumn(edgesList.slice(0, leftCount), "left")`.
- Calls `placeColumn(edgesList.slice(leftCount), "right")`.
- **If** `opts.draftEdge`:
  - Computes `label` as ``+ ${opts.draftEdge.name || "transition"} · draft``.
  - Calls `Math.max(130, pillWidth(label))` (as `pw`).
  - Calls `Math.round(width / 2)` (as `cx`).
  - Calls `Math.min(height - 26, hubY + hubH + 46)` (as `cy`).
  - Calls `positionedEdges.push({ id: "__draft__", edgeIds: [], tone: "draft", dashed: true, path:…`.
- Returns `{ width, height, nodes: [hubBox], edges: positionedEdges, initialMarker: { cx: hubX - 24,…`.

*Source: [StateGraph.tsx:456–516](../../../../../packages/studio/src/page/StateGraph.tsx#L456-L516)*

### `layoutGraph(graph, opts)`

*Takes `graph: SpecModelGraph`, `opts: { showGuards: boolean; showInvariants: boolean;…`; returns `GraphLayout`.*

- If `graph.projectionKind` is "topology", returns the result of `layoutTopology(graph, opts)`.
- Computes `nodes` as `graph.projectionKind === "projected" ? layoutProjectedNodes(graph, opts.compact) : …`.
- Calls `buildRoutedEdges(graph, nodes, opts)` (as `edges`).
- Computes `allXs` as `[ ...nodes.flatMap((n) => [n.x, n.x + n.w]), ...edges.flatMap((e) => e.pills.flatMa…`.
- Computes `allYs` as `[ ...nodes.flatMap((n) => [n.y, n.y + n.h]), ...edges.flatMap((e) => e.pills.flatMa…`.
- Computes `minX` as `allXs.length ? Math.min(...allXs) : 0`.
- Computes `minY` as `allYs.length ? Math.min(...allYs) : 0`.
- Computes `shiftX` as `minX < 36 ? Math.round(36 - minX) : 0`.
- Computes `shiftY` as `minY < 28 ? Math.round(28 - minY) : 0`.
- Computes `shiftedNodes` as `shiftX || shiftY ? nodes.map((n) => ({ ...n, x: n.x + shiftX, y: n.y + shiftY })) :…`.
- Computes `shiftedEdges` as `shiftX || shiftY ? edges.map((edge) => ({ ...edge, path: translateSvgPath(edge.path…`.
- Calls `Math.max( opts.compact ? 560 : 760, ...shiftedNodes.map((n) => n.x + n.w + 40), ...shif…` (as `maxX`).
- Calls `Math.max( opts.compact ? 360 : 440, ...shiftedNodes.map((n) => n.y + n.h + 40), ...shif…` (as `maxY`).
- Computes `initNode` as `shiftedNodes.find((n) => n.node.initial) ?? shiftedNodes[0]`.
- Computes `initialMarker` as `initNode ? { cx: Math.max(12, initNode.x - 28), cy: Math.round(initNode.y + initNod…`.
- Returns `{ width: Math.round(maxX), height: Math.round(maxY), nodes: shiftedNodes, edges: shiftedE…`.

*Source: [StateGraph.tsx:518–573](../../../../../packages/studio/src/page/StateGraph.tsx#L518-L573)*

### `StateGraphCanvas({ graph, activeNode, selectedNo…)`

Deterministic interactive SVG state machine diagram reusable in StateGraph and SplitView.

*Takes `{ graph, activeNode, selectedNo…: StateGraphCanvasProps`.*

- Calls `useId().replace(/:/g, "")` (as `uid`).
- Computes `showGuards` as `showOverlays?.guards ?? true`.
- Computes `showInvariants` as `showOverlays?.invariants ?? true`.
- Computes `showLiveness` as `showOverlays?.liveness ?? true`.
- Calls `useMemo( () => graph.nodes.length ? layoutGraph(graph, { showGuards, showInvariants, sh…` (as `layout`).
- Calls `useMemo(() => new Map(graph.edges.map((e) => [e.id, e])), [graph.edges])` (as `edgeById`).
- Returns `<EmptyState title="No state nodes in this spec" className="py-12" />` if `layout` is missing or false.
- Computes `isHighlightedEdgeId` as `(edgeId: string): boolean => { if (edgeId === selectedEdge) return true; const raw …`.
- Computes `markerFor` as `(tone: PositionedEdge["tone"]) => tone === "selected" || tone === "draft" ? `url(#$…`.
- Computes `edgeStroke` as `(tone: PositionedEdge["tone"]) => tone === "selected" || tone === "draft" ? "stroke…`.
- Computes `pillRectClass` as `(tone: EdgePill["tone"]) => tone === "selected" || tone === "draft" ? "fill-accent …`.
- Computes `pillTextClass` as `(tone: EdgePill["tone"]) => tone === "selected" || tone === "draft" ? "fill-primary…`.
- Returns `<svg viewBox={`0 0 ${layout.width} ${layout.height}`} role="group" aria-label={`${graph.s…`.

*Source: [StateGraph.tsx:576–786](../../../../../packages/studio/src/page/StateGraph.tsx#L576-L786)*

### `primitiveToString(v, fallback)`

--- Live guard & state formatting helpers ----------------------------------------------------------------------

*Takes `fallback: string`; returns `string`.*

Returns `typeof v === "string" || typeof v === "number" || typeof v === "boolean" ? String(v) : fa…`.

*Source: [StateGraph.tsx:790–792](../../../../../packages/studio/src/page/StateGraph.tsx#L790-L792)*

### `formatStateCompact(state)`

*Returns `string`.*

Returns `JSON.stringify(state) ?? ""` if `state` is missing or false or `state` is not an object or `Array.isArray(state)`, calls `Object.entries(state as Record<string, unknown>)` (as `entries`), and returns ``{ ${entries.map(([k, v]) => `${k}: ${formatStateValue(v, true)}`).join(", ")} }``.

*Source: [StateGraph.tsx:794–798](../../../../../packages/studio/src/page/StateGraph.tsx#L794-L798)*

### `evaluateGuardClause(clause, state, sender, overallAllowed)`

*Takes `clause: string`, `sender: string | undefined`, `overallAllowed: boolean | undefined`; returns `{ status: "ok" | "bad" | "unknown"; label: string; }`.*

- Computes `rec` as `state && typeof state === "object" && !Array.isArray(state) ? (state as Record<stri…`.
- Calls `/^by\s*==\s*([A-Z]\w*)$/.exec(clause)` (as `byEq`).
- **If** `byEq`:
  - Returns `{ status: "ok", label: `✓ ${byEq[1]}` }` if `sender` is missing or false.
  - Returns `sender === byEq[1] ? { status: "ok", label: "✓" } : { status: "bad", label: `✗ (${sender}…`.
- **If** `rec`:
  - Calls `/^\w+\.([A-Za-z_]\w*)\s*==\s*([A-Za-z0-9_"-]+)$/.exec(clause)` (as `eq`).
  - **If** `eq` and `eq[1] in rec`:
    - Calls `String(rec[eq[1]])` (as `actual`).
    - Calls `eq[2].replace(/^"|"$/g, "")` (as `expected`).
    - Returns `actual === expected ? { status: "ok", label: "✓" } : { status: "bad", label: `✗ (${actual…`.
  - Calls `/^\w+\.([A-Za-z_]\w*)\s*!=\s*([A-Za-z0-9_"-]+)$/.exec(clause)` (as `neq`).
  - **If** `neq` and `neq[1] in rec`:
    - Calls `String(rec[neq[1]])` (as `actual`).
    - Calls `neq[2].replace(/^"|"$/g, "")` (as `expected`).
    - Returns `actual !== expected ? { status: "ok", label: "✓" } : { status: "bad", label: `✗ (${actual…`.
  - Calls `/^\w+\.([A-Za-z_]\w*)\s*(>|>=|<|<=)\s*(-?\d+)$/.exec(clause)` (as `cmp`).
  - **If** `cmp` and `typeof rec[cmp[1]]` is "number":
    - Computes `val` as `rec[cmp[1]]`.
    - Calls `Number(cmp[3])` (as `rhs`).
    - Computes `ok` as `cmp[2] === ">" ? val > rhs : cmp[2] === ">=" ? val >= rhs : cmp[2] === "<" ? val < …`.
    - Returns `ok ? { status: "ok", label: `✓ (${val})` } : { status: "bad", label: `✗ (${val})` }`.
  - Calls `/^not\s*\(\s*\w+\.([A-Za-z_]\w*)\s*\)$/.exec(clause)` (as `negBool`).
  - **If** `negBool` and `typeof rec[negBool[1]]` is "boolean":
    - Computes `ok` as `!rec[negBool[1]]`.
    - Returns `ok ? { status: "ok", label: "✓" } : { status: "bad", label: "✗ (true)" }`.
  - Calls `/^\w+\.([A-Za-z_]\w*)$/.exec(clause)` (as `posBool`).
  - **If** `posBool` and `typeof rec[posBool[1]]` is "boolean":
    - Calls `Boolean(rec[posBool[1]])` (as `ok`).
    - Returns `ok ? { status: "ok", label: "✓" } : { status: "bad", label: "✗ (false)" }`.
- Returns `{ status: "ok", label: "✓" }` if `overallAllowed` is `true`.
- Returns `{ status: "unknown", label: "·" }` if `overallAllowed` is `false`.
- Returns `{ status: "unknown", label: "" }`.

*Source: [StateGraph.tsx:800–846](../../../../../packages/studio/src/page/StateGraph.tsx#L800-L846)*

### `ruleProseFor(spec, key)`

*Takes `spec: Working`, `key: string`; returns `string`.*

- **For const story of spec.outline.stories:**
  - **For const rule of story.rules:**
    - If `ruleKey(story.title, rule.title)` is `key`, returns the result of `itemsOf(rule.body).filter((i) => !i.quint).map((i) => i.text).join("\n\n")`.
- Returns `""`.

*Source: [StateGraph.tsx:848–857](../../../../../packages/studio/src/page/StateGraph.tsx#L848-L857)*

### `uniqueRuleHeading(spec, base)`

*Takes `spec: Working`, `base: string`; returns `string`.*

- Computes `existing` as `new Set(spec.outline.stories.flatMap((s) => s.rules.map((r) => r.title.trim())))`.
- Returns `base` if `existing` does not contain `base`.
- **For let i = 2; i < 100; i++:**
  - Computes `candidate` as ``${base} (${i})``.
  - Returns `candidate` if `existing` does not contain `candidate`.
- Returns ``${base} (${Date.now()})``.

*Source: [StateGraph.tsx:859–867](../../../../../packages/studio/src/page/StateGraph.tsx#L859-L867)*

### `InspectorSection({ label, count, defaultOpen = t…)`

--- Inspector Sub-Panels ---------------------------------------------------------------------------------------

*Takes `{ label, count, defaultOpen = t…: { label: ReactNode; count?: number; defaultOpen…`.*

Returns `<CollapsibleSection label={label} meta={count} defaultOpen={defaultOpen}>{children}</Coll…`.

*Source: [StateGraph.tsx:871–873](../../../../../packages/studio/src/page/StateGraph.tsx#L871-L873)*

### `RuleLinkList({ file, items, glyph, tone = "t…)`

*Takes `{ file, items, glyph, tone = "t…: { file: string; items: { name: string; ruleKey:…`.*

Returns `<> {items.map((item) => ( <button key={item.name} type="button" onClick={() => reveal(fil…`.

*Source: [StateGraph.tsx:875–903](../../../../../packages/studio/src/page/StateGraph.tsx#L875-L903)*

### `EdgeLinkList({ edges, onSelectEdge, describe…)`

*Takes `{ edges, onSelectEdge, describe…: { edges: GraphEdge[]; onSelectEdge: (edgeId: st…`.*

Returns `empty ? <div className="text-xs text-muted-foreground">{empty}</div> : null` if `edges.length` is missing or false, then returns `<div className="flex flex-col gap-1"> {edges.map((e) => ( <button key={e.id} type="button…`.

*Source: [StateGraph.tsx:905–932](../../../../../packages/studio/src/page/StateGraph.tsx#L905-L932)*

### `ComposerField({ id, label, value, onChange, m…)`

*Takes `{ id, label, value, onChange, m…: { id: string; label: ReactNode; value: string; …`.*

Returns `<div className="flex flex-col gap-1"> <Label htmlFor={id} className="text-xs text-muted-f…`.

*Source: [StateGraph.tsx:934–956](../../../../../packages/studio/src/page/StateGraph.tsx#L934-L956)*

### `ComposerShell({ title, file, diffPreview, can…)`

*Takes `{ title, file, diffPreview, can…: { title: string; file: string; diffPreview: str…`.*

Returns `<div className="flex flex-col gap-3"> <div className="flex items-center justify-between g…`.

*Source: [StateGraph.tsx:958–995](../../../../../packages/studio/src/page/StateGraph.tsx#L958-L995)*

### `EdgeInspector({ spec, graph, edge, sim })`

*Takes `{ spec, graph, edge, sim }: { spec: Working; graph: SpecModelGraph; edge: G…`.*

- Computes `fromLabel` as `graph.nodes.find((n) => n.id === edge.from)?.label ?? edge.from`.
- Computes `toLabel` as `graph.nodes.find((n) => n.id === edge.to)?.label ?? edge.to`.
- Calls `ruleProseFor(spec, edge.ruleKey)` (as `prose`).
- Computes `simEv` as `sim.kind === "ready" ? sim.data.enabledEvents?.find((e) => e.name === edge.name) : …`.
- Computes `clauses` as `edge.guardExpr ? [...new Set(edge.guardExpr.split(/\s+and\s+/).map((c) => c.trim())…`.
- Computes `preservedCount` as `graph.globalInvariants.length + graph.stepRules.length`.
- Returns `<div className="flex flex-col gap-4"> <div className="flex flex-col gap-1 border-b border…`.

*Source: [StateGraph.tsx:997–1095](../../../../../packages/studio/src/page/StateGraph.tsx#L997-L1095)*

### `NodeInspector({ spec, graph, node, activeNode…)`

*Takes `{ spec, graph, node, activeNode…: { spec: Working; graph: SpecModelGraph; node: G…`.*

- Calls `graph.edges.filter((e) => e.from === node.id)` (as `outgoing`).
- Calls `graph.edges.filter((e) => e.to === node.id && e.from !== node.id)` (as `incoming`).
- Calls `(graph.stateType ?? "s")[0].toLowerCase()` (as `stateParam`).
- Computes `stateType` as `graph.stateType ?? "State"`.
- Computes `defaultStory` as `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title ?? spec.outli…`.
- Computes `stateCond` as `graph.statusField ? `${stateParam}.${graph.statusField} == ${node.id}` : node.predi…`.
- Computes `scaffoldInvariant` as `() => { const clean = node.id.replace(/[^A-Za-z0-9]/g, ""); const heading = uniqueR…`.
- Computes `scaffoldGoal` as `() => { const clean = node.id.replace(/[^A-Za-z0-9]/g, ""); const heading = uniqueR…`.
- Returns `<div className="flex flex-col gap-4"> <div className="flex flex-col gap-1 border-b border…`.

*Source: [StateGraph.tsx:1097–1200](../../../../../packages/studio/src/page/StateGraph.tsx#L1097-L1200)*

### `TransitionComposer({ spec, graph, initialFrom, ini…)`

*Takes `{ spec, graph, initialFrom, ini…: { spec: Working; graph: SpecModelGraph; initial…`.*

- Computes `defaultStory` as `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title ?? spec.outli…`.
- Calls `useState("transition")` (as `[name, setName]`).
- Calls `useState(graph.roles[graph.roles.length - 1] ?? "")` (as `[sender, setSender]`).
- Calls `useState(initialFrom)` (as `[from, setFrom]`).
- Calls `useState(initialTo)` (as `[to, setTo]`).
- Calls `useState(defaultStory)` (as `[story, setStory]`).
- Calls `useState<string | null>(null)` (as `[headingOverride, setHeadingOverride]`).
- Calls `useState<string | null>(null)` (as `[guardOverride, setGuardOverride]`).
- Calls `useState<string | null>(null)` (as `[updateOverride, setUpdateOverride]`).
- Computes `stateType` as `graph.stateType ?? "State"`.
- Calls `stateType[0].toLowerCase()` (as `stateParam`).
- Computes `cleanName` as `name.trim().replace(/[^A-Za-z0-9_]/g, "") || "transition"`.
- Calls `cap(cleanName)` (as `capName`).
- Computes `hasRoles` as `graph.roles.length > 0`.
- Computes `senderParam` as `hasRoles ? `, by: ${graph.roleType ?? "Role"}` : ""`.
- Computes `defaultHeading` as `sender ? `${sender} can ${cleanName} from ${from} to ${to}` : `${capName} moves fro…`.
- Computes `defaultGuard` as `[ ...(hasRoles && sender.trim() ? [`by == ${sender.trim()}`] : []), ...(graph.statu…`.
- Computes `defaultUpdate` as `graph.statusField && to.trim() ? `{ ...${stateParam}, ${graph.statusField}: ${to.tr…`.
- Computes `heading` as `headingOverride ?? defaultHeading`.
- Computes `guardExpr` as `guardOverride ?? defaultGuard`.
- Computes `updateExpr` as `updateOverride ?? defaultUpdate`.
- Calls `[ `pure def can${capName}(${stateParam}: ${stateType}${senderParam}): bool =`, ` ${guar…` (as `quint`).
- Calls `[ `+ ### ${heading}`, "+", "+ ```quint", ...quint.split("\n").map((l) => `+ ${l}`), "+ …` (as `diffPreview`).
- Computes `updateDraft` as `(next: DraftEdge) => onDraftChange(next)`.
- Calls `spec.outline.stories.map((s) => s.title.trim()).filter(Boolean)` (as `storyTitles`).
- Calls `graph.nodes.map((n) => n.id)` (as `nodeIds`).
- Computes `handleApply` as `() => { if (!heading.trim() || !cleanName) return; const ok = addRuleFromGraph(spec…`.
- Returns `<ComposerShell title="New Transition" file={spec.file} diffPreview={diffPreview} canApply…`.

*Source: [StateGraph.tsx:1202–1365](../../../../../packages/studio/src/page/StateGraph.tsx#L1202-L1365)*

### `StateComposer({ spec, graph, onClose })`

*Takes `{ spec, graph, onClose }: { spec: Working; graph: SpecModelGraph; onClose…`.*

- Computes `defaultStory` as `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title ?? spec.outli…`.
- Calls `useState("NewState")` (as `[stateName, setStateName]`).
- Calls `useState(defaultStory)` (as `[story, setStory]`).
- Calls `useState<string | null>(null)` (as `[headingOverride, setHeadingOverride]`).
- Calls `useState<string | null>(null)` (as `[invOverride, setInvOverride]`).
- Calls `cap(stateName.trim().replace(/[^A-Za-z0-9_]/g, "") || "NewState")` (as `cleanState`).
- Computes `stateType` as `graph.stateType ?? "State"`.
- Calls `stateType[0].toLowerCase()` (as `stateParam`).
- Computes `field` as `graph.statusField ?? "status"`.
- Computes `heading` as `headingOverride ?? `A ${stateType.toLowerCase()} can be ${cleanState.toLowerCase()}``.
- Computes `invExpr` as `invOverride ?? `${stateParam}.${field} == ${cleanState}``.
- Computes `quint` as ``pure def sometimes${cleanState}(${stateParam}: ${stateType}): bool =\n ${invExpr}``.
- Calls `[`+ ### ${heading}`, "+", "+ ```quint", ...quint.split("\n").map((l) => `+ ${l}`), "+ `…` (as `diffPreview`).
- Computes `handleApply` as `() => { if (!heading.trim()) return; const prose = `Introduces the \`${cleanState}\…`.
- Returns `<ComposerShell title="New State" file={spec.file} diffPreview={diffPreview} canApply={Boo…`.

*Source: [StateGraph.tsx:1367–1405](../../../../../packages/studio/src/page/StateGraph.tsx#L1367-L1405)*

### `OverviewInspector({ spec, graph, onSelectNode, on…)`

*Takes `{ spec, graph, onSelectNode, on…: { spec: Working; graph: SpecModelGraph; onSelec…`.*

Returns `<div className="flex flex-col gap-4"> <div className="border-b border-border pb-3"> <h2 c…`.

*Source: [StateGraph.tsx:1407–1473](../../../../../packages/studio/src/page/StateGraph.tsx#L1407-L1473)*

### `SimulatorDock({ graph, sim, stepping, paramDr…)`

--- Live Simulator Dock ----------------------------------------------------------------------------------------

*Takes `{ graph, sim, stepping, paramDr…: { graph: SpecModelGraph; sim: SimState; steppin…`.*

- Calls `useMemo(() => new Map(graph.edges.map((e) => [e.name, e])), [graph.edges])` (as `edgeByName`).
- Returns `<div className="flex items-center justify-between border-t border-border bg-card px-4 py-…` if `sim.kind` is "loading".
- Returns `<div className="flex items-center justify-between border-t border-border bg-card px-4 py-…` if `sim.kind` is "unavailable".
- Computes `{ data, stepCount }` as `sim`.
- Calls `(data.enabledEvents ?? []).filter((e) => e.allowed)` (as `enabled`).
- Returns `<div className="flex flex-col gap-2 border-t border-border bg-card px-4 py-2.5"> <div cla…`.

*Source: [StateGraph.tsx:1477–1568](../../../../../packages/studio/src/page/StateGraph.tsx#L1477-L1568)*

### `defaultInspectorFor(graph, focusNode?, focusEdge?)`

--- Main StateGraph Workspace ----------------------------------------------------------------------------------

*Takes `graph: SpecModelGraph | undefined`, `focusNode: string`, `focusEdge: string`; returns `InspectorMode`.*

- Returns `{ kind: "overview" }` if `graph` is missing or false.
- **If** `focusEdge`:
  - Calls `graph.edges.find((e) => e.id === focusEdge || e.name === focusEdge)` (as `match`).
  - Returns `{ kind: "edge", edgeId: match.id }` if `match`.
- **If** `focusNode`:
  - Calls `graph.nodes.find((n) => n.id === focusNode)` (as `match`).
  - Returns `{ kind: "node", nodeId: match.id }` if `match`.
- Computes `preferred` as `graph.edges.find((e) => !e.selfLoop) ?? graph.edges[0]`.
- Returns `{ kind: "edge", edgeId: preferred.id }` if `preferred`.
- Returns `{ kind: "node", nodeId: graph.nodes[0].id }` if `graph.nodes[0]`.
- Returns `{ kind: "overview" }`.

*Source: [StateGraph.tsx:1572–1586](../../../../../packages/studio/src/page/StateGraph.tsx#L1572-L1586)*

### `StateGraph({ spec, graph })`

Interactive state machine view: toolbar, SVG canvas, live simulator dock, and contextual inspector/composer.

*Takes `{ spec, graph }: { spec: Working; graph: SpecModelGraph | undefi…`.*

- Calls `useState({ guards: true, invariants: true, liveness: true })` (as `[overlays, setOverlays]`).
- Calls `useState(true)` (as `[inspectorOpen, setInspectorOpen]`).
- Computes `focusKey` as ``${spec.file}|${S.focusNode ?? ""}|${S.focusEdge ?? ""}``.
- Calls `useState<{ forKey: string; mode: InspectorMode } | undefined>(undefined)` (as `[savedInspector, setSavedInspector]`).
- Calls `useState<DraftEdge | undefined>(undefined)` (as `[draftEdge, setDraftEdge]`).
- Calls `useState<Record<string, string>>({})` (as `[paramDrafts, setParamDrafts]`).
- Computes `moduleName` as `graph?.module ?? S.snap?.specs.find((s) => s.file === spec.file)?.module`.
- Computes `isLibrary` as `!graph || graph.projectionKind === "library"`.
- Calls `useModelSim(moduleName, !isLibrary)` (as `{ sim: simData, loading: simLoading, bu…`).
- Computes `inspector` as `savedInspector?.forKey === focusKey ? savedInspector.mode : defaultInspectorFor(gra…`.
- Computes `setInspector` as `(mode: InspectorMode) => { setSavedInspector({ forKey: focusKey, mode }); if (mode.…`.
- Returns `<div className="flex h-full min-h-0 flex-1 items-center justify-center p-8"> <EmptyState …` if `graph` is missing or false or `graph.projectionKind` is "library".
- Computes `sim` as `!moduleName ? { kind: "unavailable" } : simLoading ? { kind: "loading" } : simData?…`.
- Computes `activeNode` as `sim.kind === "ready" ? sim.data.activeNode : graph.nodes.find((n) => n.initial)?.id`.
- Computes `selectedEdgeId` as `inspector.kind === "edge" ? inspector.edgeId : undefined`.
- Computes `selectedNodeId` as `inspector.kind === "node" ? inspector.nodeId : undefined`.
- Computes `uniqueTransitionCount` as `new Set(graph.edges.map((e) => e.name)).size`.
- Computes `openTransitionComposer` as `(from?: string) => { const startFrom = from ?? activeNode ?? graph.nodes[0]?.id ?? …`.
- Computes `handleStep` as `(ev: NonNullable<SimResult["enabledEvents"]>[number]) => { if (!moduleName || sim.k…`.
- Computes `handleReset` as `() => { if (!moduleName) return; setParamDrafts({}); void reset(); }`.
- Computes `selectedEdgeObj` as `selectedEdgeId ? graph.edges.find((e) => e.id === selectedEdgeId) : undefined`.
- Computes `selectedNodeObj` as `selectedNodeId ? graph.nodes.find((n) => n.id === selectedNodeId) : undefined`.
- Returns `<div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden lg:flex-row"> <div cl…`.

*Source: [StateGraph.tsx:1589–1785](../../../../../packages/studio/src/page/StateGraph.tsx#L1589-L1785)*
