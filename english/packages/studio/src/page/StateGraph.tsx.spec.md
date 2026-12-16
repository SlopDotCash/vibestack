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

Returns `false` if `!list?.length`, sets `targets` to `new Set(list.flatMap((n) => [n, transitionNameFromGuard(n)]))`, and returns `targets.has(edge.name) || (edge.guard !== undefined && targets.has(edge.guard))`.

*Source: [StateGraph.tsx:87–91](../../../../../packages/studio/src/page/StateGraph.tsx#L87-L91)*

### `cleanExpr(expr)`

*Takes `expr` (`string`); returns `string`.*

Returns the result of `expr .replace(/^not\s*\(\s*([^()]+?)\s*==\s*([^()]+?)\s*\)$/, "$1 != $2") .replace(/\b[…`.

*Source: [StateGraph.tsx:93–99](../../../../../packages/studio/src/page/StateGraph.tsx#L93-L99)*

### `escapeRegExp(s)`

*Takes `s` (`string`); returns `string`.*

Returns the result of `s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.

*Source: [StateGraph.tsx:101–103](../../../../../packages/studio/src/page/StateGraph.tsx#L101-L103)*

### `shortGuardSnippet(edge, statusField?)`

*Takes `edge` (`GraphEdge`) and optional `statusField` (`string`); returns `string`.*

- **If** `edge.condition`:
  - Calls `cleanExpr(edge.condition)` (as `cond`).
  - Returns the result of `clip(cond, 14)`.
- Returns `""` if `edge.guardExpr` is missing or false.
- Sets `statusRe` to `new RegExp(`^\\w+\\.${escapeRegExp(statusField)}\\s*==`)` when `statusField`, otherwise `undefined`.
- Calls `edge.guardExpr.split(/\s+and\s+/).map((c) => c.trim()).filter((c) => { if (/^by\s*==/.t…` (as `clauses`).
- Sets `first` to `cleanExpr(clauses[0])` when `clauses[0]`, otherwise `""`.
- Returns the result of `clip(first, 14)`.

*Source: [StateGraph.tsx:105–121](../../../../../packages/studio/src/page/StateGraph.tsx#L105-L121)*

### `formatEdgeLabel(edge, showGuards, statusField?, compactLabel?)`

*Takes `edge` (`GraphEdge`), `showGuards` (`boolean`), optional `statusField` (`string`), and optional `compactLabel` (`boolean`); returns `string`.*

- Sets `parts` to `[edge.name]`.
- **If** `showGuards`:
  - Sets `cond` to `""` when `compactLabel` and `edge.condition` is missing or false, otherwise `shortGuardSnippet(edge, statusField)`.
  - If `cond`, appends ``[${cond}]`` to `parts`.
- If `edge.sender` and `compactLabel` is missing or false and `parts.join(" ").length + edge.sender.length + 3` is at most `24`, appends ``(${edge.sender})`` to `parts`.
- Returns the result of `parts.join(" ")`.

*Source: [StateGraph.tsx:123–133](../../../../../packages/studio/src/page/StateGraph.tsx#L123-L133)*

### `pillWidth(text)`

*Takes `text` (`string`); returns `number`.*

Returns the result of `Math.max(54, Math.ceil(text.length * 7.2 + 20))`.

*Source: [StateGraph.tsx:135–137](../../../../../packages/studio/src/page/StateGraph.tsx#L135-L137)*

### `clipToBox(box, fromX, fromY, toX, toY, pad)`

*Takes `box` (`Box`), `fromX` (`number`), `fromY` (`number`), `toX` (`number`), `toY` (`number`), and `pad` (`number`); returns `[number, number]`.*

- Sets `dx` to `toX - fromX`.
- Sets `dy` to `toY - fromY`.
- Returns `[fromX, fromY]` if `Math.abs(dx)` is below `0.001` and `Math.abs(dy)` is below `0.001`.
- Sets `hw` to `box.w / 2 + pad`.
- Sets `hh` to `box.h / 2 + pad`.
- Sets `cx` to `box.x + box.w / 2`.
- Sets `cy` to `box.y + box.h / 2`.
- Sets `tx` to `hw / Math.abs(dx)` when `Math.abs(dx)` exceeds `0.001`, otherwise `Number.POSITIVE_INFINITY`.
- Sets `ty` to `hh / Math.abs(dy)` when `Math.abs(dy)` exceeds `0.001`, otherwise `Number.POSITIVE_INFINITY`.
- Calls `Math.min(tx, ty)` (as `t`).
- Returns `[cx + dx * t, cy + dy * t]`.

*Source: [StateGraph.tsx:139–151](../../../../../packages/studio/src/page/StateGraph.tsx#L139-L151)*

### `segmentHitsBox(x1, y1, x2, y2, box, margin)`

*Takes `x1` (`number`), `y1` (`number`), `x2` (`number`), `y2` (`number`), `box` (`Box`), and `margin` (`number`); returns `boolean`.*

- Sets `minX` to `box.x - margin`.
- Sets `maxX` to `box.x + box.w + margin`.
- Sets `minY` to `box.y - margin`.
- Sets `maxY` to `box.y + box.h + margin`.
- **For let i = 1; i <= 7; i++:**
  - Sets `t` to `i / 8`.
  - Sets `px` to `x1 + (x2 - x1) * t`.
  - Sets `py` to `y1 + (y2 - y1) * t`.
  - Returns `true` if `px` is at least `minX` and `px` is at most `maxX` and `py` is at least `minY` and `py` is at most `maxY`.
- Returns `false`.

*Source: [StateGraph.tsx:153–165](../../../../../packages/studio/src/page/StateGraph.tsx#L153-L165)*

### `layoutEnumNodes(graph, showInv, compact)`

*Takes `graph` (`SpecModelGraph`), `showInv` (`boolean`), and `compact` (`boolean`); returns `PositionedNode[]`.*

- Sets `{ nodes, edges }` to `graph`.
- Returns `[]` if `nodes.length` is missing or false.
- Sets `w` to `158` when `compact`, otherwise `178`.
- Sets `h` to `(compact ? 74 : 84)` when `showInv`, otherwise `(compact ? 50 : 56)`.
- Sets `colStep` to `304` when `compact`, otherwise `368`.
- Sets `rowStep` to `176` when `compact`, otherwise `208`.
- Sets `outMap` to `new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set()]))`.
- Sets `inMap` to `new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set()]))`.
- **For each `e` in `edges`:**
  - If `e.from` is `e.to`, skips to the next iteration.
  - Calls `outMap.get(e.from)?.add(e.to)`.
  - Calls `inMap.get(e.to)?.add(e.from)`.
- Sets `init` to `nodes.find((n) => n.initial) ?? nodes[0]`.
- Sets `depth` to `new Map<string, number>([[init.id, 0]])`.
- Sets `queue` to `[init.id]`.
- **For queue.length:**
  - Calls `queue.shift()` (as `cur`).
  - Calls `depth.get(cur)` (as `d`).
  - **For each `next` in `outMap.get(cur) ?? []`:**
    - **If** `depth` does not contain `next`:
      - Saves `next` in `depth`.
      - Appends `next` to `queue`.
- Calls `Math.max(0, ...depth.values())` (as `maxD`).
- **For each `n` in `nodes`:**
  - If `depth` does not contain `n.id`, saves `n.id` in `depth`.
- Sets `coords` to `new Map<string, { col: number; row: number }>()`.
- **If** `nodes.length` is at most `3`:
  - Calls `nodes.forEach((n, i) => coords.set(n.id, { col: i, row: 0 }))`.
- **Otherwise:**
  - Sets `usedTop` to `new Set<string>()`.
  - Sets `mainNodes` to `[]`.
  - **For each `n` in `nodes`:**
    - Calls `depth.get(n.id)` (as `d`).
    - Sets `outs` to `[...(outMap.get(n.id) ?? [])]`.
    - Sets `ins` to `[...(inMap.get(n.id) ?? [])]`.
    - Sets `bidirHost` to `d >= 2 && outs.length === 1 && ins.includes(outs[0]) && depth.get(outs[0]) === d - …`.
    - **If** `bidirHost` and `usedTop` does not contain `bidirHost`:
      - Calls `usedTop.add(bidirHost)`.
      - Saves `n.id` in `coords`.
      - Skips to the next iteration.
    - Sets `returnsEarly` to `d >= 2 && outs.length > 0 && outs.every((t) => (depth.get(t) ?? 0) < d - 1)`.
    - **If** `returnsEarly` and `ins` is non-empty:
      - Sets `avgCol` to `((depth.get(ins[0]) ?? d - 1) + (depth.get(outs[0]) ?? 0)) / 2`.
      - Saves `n.id` in `coords`.
      - Skips to the next iteration.
    - Appends `n` to `mainNodes`.
  - Sets `byCol` to `new Map<number, GraphNode[]>()`.
  - **For each `n` in `mainNodes`:**
    - Calls `Math.min(depth.get(n.id)!, 3)` (as `c`).
    - Saves `c` in `byCol`.
  - **For each `[col, group]` in `byCol`:**
    - Calls `group.forEach((n, idx) => { const row = group.length === 1 ? 0 : idx - (group.length - …`.
- Calls `nodes.map((node) => { const c = coords.get(node.id) ?? { col: 0, row: 0 }; return { nod…` (as `raw`).
- Calls `Math.min(...raw.map((n) => n.x))` (as `minX`).
- Calls `Math.min(...raw.map((n) => n.y))` (as `minY`).
- Sets `padX` to `52` when `compact`, otherwise `68`.
- Sets `padY` to `64` when `compact`, otherwise `76`.
- Returns the result of `raw.map((n) => ({ ...n, x: Math.round(n.x - minX + padX), y: Math.round(n.y - minY + pa…`.

*Source: [StateGraph.tsx:167–246](../../../../../packages/studio/src/page/StateGraph.tsx#L167-L246)*

### `layoutProjectedNodes(graph, compact)`

*Takes `graph` (`SpecModelGraph`) and `compact` (`boolean`); returns `PositionedNode[]`.*

- Sets `w` to `186` when `compact`, otherwise `206`.
- Sets `h` to `72` when `compact`, otherwise `80`.
- Sets `colStep` to `356` when `compact`, otherwise `420`.
- Sets `rowStep` to `216` when `compact`, otherwise `244`.
- Sets `padX` to `48` when `compact`, otherwise `64`.
- Sets `padY` to `64` when `compact`, otherwise `76`.
- Returns the result of `graph.nodes.map((node, i) => ({ node, x: padX + (i % 2) * colStep, y: padY + Math.floor…`.

*Source: [StateGraph.tsx:248–262](../../../../../packages/studio/src/page/StateGraph.tsx#L248-L262)*

### `resolvePillOverlaps(pills, nodes)`

*Takes `pills` (`EdgePill[]`) and `nodes` (`PositionedNode[]`).*

- Sets `pillMargin` to `8`.
- Sets `nodeMargin` to `8`.
- **For let pass = 0; pass < 40; pass++:**
  - Sets `moved` to `false`.
  - **For let i = 0; i < pills.length; i++:**
    - **For let j = i + 1; j < pills.length; j++:**
      - Sets `a` to `pills[i]`.
      - Sets `b` to `pills[j]`.
      - Sets `ox` to `(a.w + b.w) / 2 + pillMargin - Math.abs(a.x - b.x)`.
      - Sets `oy` to `(a.h + b.h) / 2 + pillMargin - Math.abs(a.y - b.y)`.
      - **If** `ox` exceeds `0` and `oy` exceeds `0`:
        - **If** `ox` is below `oy * 0.7`:
          - Sets `shift` to `Math.ceil(ox / 2) + 1`.
          - **If** `a.x` is at most `b.x`:
            - Updates `a.x -= shift`.
            - Updates `b.x += shift`.
          - **Otherwise:**
            - Updates `a.x += shift`.
            - Updates `b.x -= shift`.
        - **Otherwise:**
          - Sets `shift` to `Math.ceil(oy / 2) + 1`.
          - **If** `a.y` is at most `b.y`:
            - Updates `a.y -= shift`.
            - Updates `b.y += shift`.
          - **Otherwise:**
            - Updates `a.y += shift`.
            - Updates `b.y -= shift`.
        - Updates `moved = true`.
    - Sets `p` to `pills[i]`.
    - **For each `n` in `nodes`:**
      - Sets `nx` to `n.x + n.w / 2`.
      - Sets `ny` to `n.y + n.h / 2`.
      - Sets `ox` to `(p.w + n.w) / 2 + nodeMargin - Math.abs(p.x - nx)`.
      - Sets `oy` to `(p.h + n.h) / 2 + nodeMargin - Math.abs(p.y - ny)`.
      - **If** `ox` exceeds `0` and `oy` exceeds `0`:
        - **If** `oy` is at most `ox`:
          - Updates `p.y += p.y <= ny ? -(oy + 3) : oy + 3`.
        - **Otherwise:**
          - Updates `p.x += p.x <= nx ? -(ox + 3) : ox + 3`.
        - Updates `moved = true`.
  - If `moved` is missing or false, exits the loop.

*Source: [StateGraph.tsx:264–303](../../../../../packages/studio/src/page/StateGraph.tsx#L264-L303)*

### `translateSvgPath(d, dx, dy)`

*Takes `d` (`string`), `dx` (`number`), and `dy` (`number`); returns `string`.*

Returns the result of `d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x: string, y: string) => `${Numbe…`.

*Source: [StateGraph.tsx:305–307](../../../../../packages/studio/src/page/StateGraph.tsx#L305-L307)*

### `buildRoutedEdges(graph, positioned, opts)`

*Takes `graph` (`SpecModelGraph`), `positioned` (`PositionedNode[]`), and `opts` (`{ showGuards: boolean; showLiveness: boolean; draftEdge?: D…`); returns `PositionedEdge[]`.*

- Sets `nodeMap` to `new Map(positioned.map((n) => [n.node.id, n]))`.
- Sets `bundles` to `new Map<string, GraphEdge[]>()`.
- **For each `e` in `graph.edges`:**
  - If `nodeMap` does not contain `e.from` or `nodeMap` does not contain `e.to`, skips to the next iteration.
  - Sets `key` to ``${e.from}-->${e.to}``.
  - Saves `key` in `bundles`.
- Sets `graphCx` to `positioned.reduce((s, n) => s + n.x + n.w / 2, 0) / Math.max(1, positioned.length)`.
- Sets `graphCy` to `positioned.reduce((s, n) => s + n.y + n.h / 2, 0) / Math.max(1, positioned.length)`.
- Sets `routed` to `[]`.
- **For each `[key, list]` in `bundles`:**
  - Calls `nodeMap.get(list[0].from)` (as `fromBox`).
  - Calls `nodeMap.get(list[0].to)` (as `toBox`).
  - Sets `isSelf` to `fromBox === toBox`.
  - Sets `hasReverse` to `!isSelf && bundles.has(`${list[0].to}-->${list[0].from}`)`.
  - Sets `liveEdge` to `list.find((e) => e.liveness)` when `opts.showLiveness`, otherwise `undefined`.
  - Sets `tone` to `"liveness"` when `liveEdge`, otherwise `"default"`.
  - Calls `Boolean(liveEdge)` (as `dashed`).
  - Sets `path` to `undefined`.
  - Sets `lx` to `undefined`.
  - Sets `ly` to `undefined`.
  - Sets `selfDir` to `-1`.
  - **If** `isSelf`:
    - Sets `cx` to `fromBox.x + fromBox.w / 2`.
    - Calls `positioned.some((n) => n !== fromBox && Math.abs((n.x + n.w / 2) - cx) < fromBox.w * 0.…` (as `blockedAbove`).
    - **If** `blockedAbove` is missing or false:
      - Sets `y0` to `fromBox.y`.
      - Updates `path = `M ${cx - 26},${y0} C ${cx - 42},${y0 - 52} ${cx + 42},${y0…`.
      - Updates `lx = Math.round(cx)`.
      - Updates `ly = Math.round(y0 - 44)`.
      - Updates `selfDir = -1`.
    - **Otherwise:**
      - Sets `y0` to `fromBox.y + fromBox.h`.
      - Calls `positioned.some((n) => n !== fromBox && n.y > fromBox.y && n.x + n.w / 2 < cx)` (as `hasBottomLeft`).
      - Calls `positioned.some((n) => n !== fromBox && n.y > fromBox.y && n.x + n.w / 2 > cx)` (as `hasBottomRight`).
      - Sets `shiftRight` to `38` when `hasBottomLeft` and `hasBottomRight` is missing or false, otherwise `0`.
      - Sets `ax` to `cx + shiftRight * 0.5`.
      - Updates `path = `M ${Math.round(ax - 24)},${y0} C ${Math.round(ax - 32)},${…`.
      - Updates `lx = Math.round(cx + shiftRight)`.
      - Updates `ly = Math.round(y0 + 46)`.
      - Updates `selfDir = 1`.
  - **Otherwise:**
    - Sets `ax` to `fromBox.x + fromBox.w / 2`.
    - Sets `ay` to `fromBox.y + fromBox.h / 2`.
    - Sets `bx` to `toBox.x + toBox.w / 2`.
    - Sets `by` to `toBox.y + toBox.h / 2`.
    - Sets `dx` to `bx - ax`.
    - Sets `dy` to `by - ay`.
    - Sets `dist` to `Math.hypot(dx, dy) || 1`.
    - Sets `nx` to `-dy / dist`.
    - Sets `ny` to `dx / dist`.
    - Calls `positioned.some((n) => n !== fromBox && n !== toBox && segmentHitsBox(ax, ay, bx, by, n…` (as `hitsOther`).
    - Sets `bow` to `0`.
    - **If** `hasReverse`:
      - Updates `bow = 48`.
    - **Otherwise:**
      - **If** `hitsOther`:
        - Sets `mx` to `(ax + bx) / 2`.
        - Sets `my` to `(ay + by) / 2`.
        - Sets `side` to `1` when `(mx - graphCx) * nx + (my - graphCy) * ny` is at least `0`, otherwise `-1`.
        - Updates `bow = 78 * side`.
      - **Otherwise:**
        - If `Math.abs(dx)` exceeds `40` and `Math.abs(dy)` exceeds `40`, updates `bow = 26`.
    - Sets `ctrlX` to `(ax + bx) / 2 + nx * bow`.
    - Sets `ctrlY` to `(ay + by) / 2 + ny * bow`.
    - Calls `clipToBox(fromBox, ax, ay, ctrlX, ctrlY, 1)` (as `[sx, sy]`).
    - Calls `clipToBox(toBox, bx, by, ctrlX, ctrlY, 5)` (as `[ex, ey]`).
    - Updates `path = Math.abs(bow) < 1 ? `M ${Math.round(sx)},${Math.round(sy)} …`.
    - Sets `apexX` to `0.25 * sx + 0.5 * ctrlX + 0.25 * ex`.
    - Sets `apexY` to `0.25 * sy + 0.5 * ctrlY + 0.25 * ey`.
    - Sets `push` to `16` when `hasReverse`, otherwise `Math.abs(bow) < 1 ? 0 : 10`.
    - Updates `lx = Math.round(apexX + nx * push)`.
    - Updates `ly = Math.round(apexY + ny * push)`.
  - Sets `pills` to `[]`.
  - **If** `isSelf` and `list.length` is at most `3`:
    - Calls `list.forEach((e, idx) => { const text = formatEdgeLabel(e, opts.showGuards, graph.statu…`.
  - **Otherwise:**
    - **If** `list.length` is at most `2`:
      - Calls `list.forEach((e, idx) => { const text = formatEdgeLabel(e, opts.showGuards, graph.statu…`.
    - **Otherwise:**
      - Sets `joined` to ``${list.slice(0, 2).map((e) => e.name).join(" · ")} +${list.length - 2}``.
      - Appends `{ id: `${key}#group`, edgeId: list[0].id, text: joined, x: …` to `pills`.
  - **If** `liveEdge?.liveness`:
    - Sets `lText` to ``↝ within ${liveEdge.liveness.within}`` when `liveEdge.liveness.within` is present, otherwise ``…`.
    - Appends `{ id: `${key}#live`, text: lText, x: lx, y: ly + 26, w: pil…` to `pills`.
  - Appends `{ id: key, edgeIds: list.map((e) => e.id), path, tone, dash…` to `routed`.
- **If** `opts.draftEdge` and `nodeMap` already contains `opts.draftEdge.from` and `nodeMap` already contains `opts.draftEdge.to`:
  - Calls `nodeMap.get(opts.draftEdge.from)` (as `f`).
  - Calls `nodeMap.get(opts.draftEdge.to)` (as `t`).
  - Sets `ax` to `f.x + f.w / 2`.
  - Sets `ay` to `f.y + f.h / 2`.
  - Sets `bx` to `t.x + t.w / 2`.
  - Sets `by` to `t.y + t.h / 2`.
  - Sets `label` to ``+ ${opts.draftEdge.name || "transition"}${opts.draftEdge.sender ? ` (${opts.draftE…`.
  - **If** `f` is `t`:
    - Sets `y0` to `f.y + f.h`.
    - Appends `{ id: "__draft__", edgeIds: [], tone: "draft", dashed: true…` to `routed`.
  - **Otherwise:**
    - Calls `Math.max(...positioned.map((n) => n.y + n.h))` (as `maxY`).
    - Calls `Math.round((ax + bx) / 2)` (as `ctrlX`).
    - Calls `Math.round(maxY + 104)` (as `ctrlY`).
    - Calls `clipToBox(f, ax, ay, ctrlX, ctrlY, 1)` (as `[sx, sy]`).
    - Calls `clipToBox(t, bx, by, ctrlX, ctrlY, 5)` (as `[ex, ey]`).
    - Calls `Math.round(maxY + 48)` (as `py`).
    - Appends `{ id: "__draft__", edgeIds: [], tone: "draft", dashed: true…` to `routed`.
- Calls `resolvePillOverlaps(routed.flatMap((r) => r.pills), positioned)`.
- Returns `routed`.

*Source: [StateGraph.tsx:309–454](../../../../../packages/studio/src/page/StateGraph.tsx#L309-L454)*

### `layoutTopology(graph, opts)`

*Takes `graph` (`SpecModelGraph`) and `opts` (`{ showGuards: boolean; draftEdge?: DraftEdge; compact: bool…`); returns `GraphLayout`.*

- Sets `hub` to `graph.nodes[0] ?? { id: graph.stateType ?? "State", label: graph.stateType ?? "Stat…`.
- Calls `Math.min(graph.stateFields.length, 6)` (as `fieldsCount`).
- Sets `hubW` to `196` when `opts.compact`, otherwise `220`.
- Calls `Math.max(82, 46 + fieldsCount * 16)` (as `hubH`).
- Sets `cardW` to `164` when `opts.compact`, otherwise `186`.
- Sets `cardH` to `34`.
- Sets `gapY` to `14`.
- Sets `edgesList` to `graph.edges`.
- Calls `Math.ceil(edgesList.length / 2)` (as `leftCount`).
- Sets `rightCount` to `edgesList.length - leftCount`.
- Calls `Math.max(1, leftCount, rightCount + (opts.draftEdge ? 1 : 0))` (as `maxCol`).
- Sets `colHeight` to `maxCol * cardH + Math.max(0, maxCol - 1) * gapY`.
- Calls `Math.max(260, Math.max(hubH, colHeight) + 96)` (as `height`).
- Sets `width` to `640` when `opts.compact`, otherwise `760`.
- Calls `Math.round((width - hubW) / 2)` (as `hubX`).
- Calls `Math.round((height - hubH) / 2)` (as `hubY`).
- Sets `hubBox` to `{ node: hub, x: hubX, y: hubY, w: hubW, h: hubH }`.
- Sets `positionedEdges` to `[]`.
- Sets `placeColumn` to `(items: GraphEdge[], side: "left" | "right") => { const startY = Math.round((height…`.
- Calls `placeColumn(edgesList.slice(0, leftCount), "left")`.
- Calls `placeColumn(edgesList.slice(leftCount), "right")`.
- **If** `opts.draftEdge`:
  - Sets `label` to ``+ ${opts.draftEdge.name || "transition"} · draft``.
  - Calls `Math.max(130, pillWidth(label))` (as `pw`).
  - Calls `Math.round(width / 2)` (as `cx`).
  - Calls `Math.min(height - 26, hubY + hubH + 46)` (as `cy`).
  - Appends `{ id: "__draft__", edgeIds: [], tone: "draft", dashed: true…` to `positionedEdges`.
- Returns `{ width, height, nodes: [hubBox], edges: positionedEdges, initialMarker: { cx: hubX - 24,…`.

*Source: [StateGraph.tsx:456–516](../../../../../packages/studio/src/page/StateGraph.tsx#L456-L516)*

### `layoutGraph(graph, opts)`

*Takes `graph` (`SpecModelGraph`) and `opts` (`{ showGuards: boolean; showInvariants: boolean; showLivenes…`); returns `GraphLayout`.*

- If `graph.projectionKind` is "topology", returns the result of `layoutTopology(graph, opts)`.
- Sets `nodes` to `layoutProjectedNodes(graph, opts.compact)` when `graph.projectionKind` is "projected", otherwise `…`.
- Calls `buildRoutedEdges(graph, nodes, opts)` (as `edges`).
- Sets `allXs` to `[ ...nodes.flatMap((n) => [n.x, n.x + n.w]), ...edges.flatMap((e) => e.pills.flatMa…`.
- Sets `allYs` to `[ ...nodes.flatMap((n) => [n.y, n.y + n.h]), ...edges.flatMap((e) => e.pills.flatMa…`.
- Sets `minX` to `Math.min(...allXs)` when `allXs.length`, otherwise `0`.
- Sets `minY` to `Math.min(...allYs)` when `allYs.length`, otherwise `0`.
- Sets `shiftX` to `Math.round(36 - minX)` when `minX` is below `36`, otherwise `0`.
- Sets `shiftY` to `Math.round(28 - minY)` when `minY` is below `28`, otherwise `0`.
- Sets `shiftedNodes` to `nodes.map((n) => ({ ...n, x: n.x + shiftX, y: n.y + shiftY }))` when `shiftX` or `shiftY`, otherwise `…`.
- Sets `shiftedEdges` to `shiftX || shiftY ? edges.map((edge) => ({ ...edge, path: translateSvgPath(edge.path…`.
- Calls `Math.max( opts.compact ? 560 : 760, ...shiftedNodes.map((n) => n.x + n.w + 40), ...shif…` (as `maxX`).
- Calls `Math.max( opts.compact ? 360 : 440, ...shiftedNodes.map((n) => n.y + n.h + 40), ...shif…` (as `maxY`).
- Sets `initNode` to `shiftedNodes.find((n) => n.node.initial) ?? shiftedNodes[0]`.
- Sets `initialMarker` to `initNode ? { cx: Math.max(12, initNode.x - 28), cy: Math.round(initNode.y + initNod…`.
- Returns `{ width: Math.round(maxX), height: Math.round(maxY), nodes: shiftedNodes, edges: shiftedE…`.

*Source: [StateGraph.tsx:518–573](../../../../../packages/studio/src/page/StateGraph.tsx#L518-L573)*

### `StateGraphCanvas(graph, activeNode, selectedNode, selectedEdge, highlightTransitions, showOverlays, draftEdge, onSelectNode, onSelectEdge, compact?)`

Deterministic interactive SVG state machine diagram reusable in StateGraph and SplitView.

*Accepts props `graph`, `activeNode`, `selectedNode`, `selectedEdge`, `highlightTransitions`, `showOverlays`, `draftEdge`, `onSelectNode`, `onSelectEdge`, and optional `compact`.*

- Calls `useId().replace(/:/g, "")` (as `uid`).
- Sets `showGuards` to `showOverlays?.guards ?? true`.
- Sets `showInvariants` to `showOverlays?.invariants ?? true`.
- Sets `showLiveness` to `showOverlays?.liveness ?? true`.
- Calls `useMemo( () => graph.nodes.length ? layoutGraph(graph, { showGuards, showInvariants, sh…` (as `layout`).
- Calls `useMemo(() => new Map(graph.edges.map((e) => [e.id, e])), [graph.edges])` (as `edgeById`).
- If `layout` is missing or false, renders a `<EmptyState>` component.
- Sets `isHighlightedEdgeId` to `(edgeId: string): boolean => { if (edgeId === selectedEdge) return true; const raw …`.
- Sets `markerFor` to `(tone: PositionedEdge["tone"]) => tone === "selected" || tone === "draft" ? `url(#$…`.
- Sets `edgeStroke` to `(tone: PositionedEdge["tone"]) => tone === "selected" || tone === "draft" ? "stroke…`.
- Sets `pillRectClass` to `(tone: EdgePill["tone"]) => tone === "selected" || tone === "draft" ? "fill-accent …`.
- Sets `pillTextClass` to `(tone: EdgePill["tone"]) => tone === "selected" || tone === "draft" ? "fill-primary…`.
- Renders a "Initial state marker" `<svg>` view, iterating over `layout.nodes`, `layout.edges`, and `subLines`.

*Source: [StateGraph.tsx:576–786](../../../../../packages/studio/src/page/StateGraph.tsx#L576-L786)*

### `primitiveToString(v, fallback)`

--- Live guard & state formatting helpers ----------------------------------------------------------------------

*Takes `v` and `fallback` (`string`); returns `string`.*

Returns `typeof v === "string" || typeof v === "number" || typeof v === "boolean" ? String(v) : fa…`.

*Source: [StateGraph.tsx:790–792](../../../../../packages/studio/src/page/StateGraph.tsx#L790-L792)*

### `formatStateCompact(state)`

*Takes `state`; returns `string`.*

Returns `JSON.stringify(state) ?? ""` if `state` is missing or false or `state` is not an object or `Array.isArray(state)`, calls `Object.entries(state as Record<string, unknown>)` (as `entries`), and returns ``{ ${entries.map(([k, v]) => `${k}: ${formatStateValue(v, true)}`).join(", ")} }``.

*Source: [StateGraph.tsx:794–798](../../../../../packages/studio/src/page/StateGraph.tsx#L794-L798)*

### `evaluateGuardClause(clause, state, sender, overallAllowed)`

*Takes `clause` (`string`), `state`, `sender` (`string | undefined`), and `overallAllowed` (`boolean | undefined`); returns `{ status: "ok" | "bad" | "unknown"; label: string; }`.*

- Sets `rec` to `state && typeof state === "object" && !Array.isArray(state) ? (state as Record<stri…`.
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
    - Sets `val` to `rec[cmp[1]]`.
    - Calls `Number(cmp[3])` (as `rhs`).
    - Sets `ok` to `val > rhs` when `cmp[2] === ">"`, otherwise `cmp[2] === ">=" ? val >= rhs : cmp[2] === "<" ? val < …`.
    - Returns `ok ? { status: "ok", label: `✓ (${val})` } : { status: "bad", label: `✗ (${val})` }`.
  - Calls `/^not\s*\(\s*\w+\.([A-Za-z_]\w*)\s*\)$/.exec(clause)` (as `negBool`).
  - **If** `negBool` and `typeof rec[negBool[1]]` is "boolean":
    - Sets `ok` to `!rec[negBool[1]]`.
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

*Takes `spec` (`Working`) and `key` (`string`); returns `string`.*

- **For each `story` in `spec.outline.stories`:**
  - **For each `rule` in `story.rules`:**
    - If `ruleKey(story.title, rule.title)` is `key`, returns the result of `itemsOf(rule.body).filter((i) => !i.quint).map((i) => i.text).join("\n\n")`.
- Returns `""`.

*Source: [StateGraph.tsx:848–857](../../../../../packages/studio/src/page/StateGraph.tsx#L848-L857)*

### `uniqueRuleHeading(spec, base)`

*Takes `spec` (`Working`) and `base` (`string`); returns `string`.*

- Sets `existing` to `new Set(spec.outline.stories.flatMap((s) => s.rules.map((r) => r.title.trim())))`.
- Returns `base` if `existing` does not contain `base`.
- **For let i = 2; i < 100; i++:**
  - Sets `candidate` to ``${base} (${i})``.
  - Returns `candidate` if `existing` does not contain `candidate`.
- Returns ``${base} (${Date.now()})``.

*Source: [StateGraph.tsx:859–867](../../../../../packages/studio/src/page/StateGraph.tsx#L859-L867)*

### `InspectorSection(label, count?, defaultOpen?, children)`

--- Inspector Sub-Panels ---------------------------------------------------------------------------------------

*Accepts props `label` (`ReactNode`), optional `count` (`number`), optional `defaultOpen` (`boolean`), and `children` (`ReactNode`).*

Renders a `<CollapsibleSection>` component.

*Source: [StateGraph.tsx:871–873](../../../../../packages/studio/src/page/StateGraph.tsx#L871-L873)*

### `RuleLinkList(file, items, glyph, tone?, showCheck?)`

*Accepts props `file` (`string`), `items` (`{ name: string; ruleKey: string }[]`), `glyph` (`string`), optional `tone` (`string`), and optional `showCheck` (`boolean`).*

Renders a UI fragment, iterating over `items`.

*Source: [StateGraph.tsx:875–903](../../../../../packages/studio/src/page/StateGraph.tsx#L875-L903)*

### `EdgeLinkList(edges, onSelectEdge, describe, empty?)`

*Accepts props `edges` (`GraphEdge[]`), `onSelectEdge` (`(edgeId: string) => void`), `describe` (`(e: GraphEdge) => string`), and optional `empty` (`string`).*

Returns `empty ? <div className="text-xs text-muted-foreground">{empty}</div> : null` if `edges.length` is missing or false, then renders a `<div>` view, iterating over `edges`.

*Source: [StateGraph.tsx:905–932](../../../../../packages/studio/src/page/StateGraph.tsx#L905-L932)*

### `ComposerField(id, label, value, onChange, mono?, children?)`

*Accepts props `id` (`string`), `label` (`ReactNode`), `value` (`string`), `onChange` (`(value: string) => void`), optional `mono` (`boolean`), and optional `children` (`ReactNode`).*

Renders a `<div>` view, composed of `<Label>`, `<Input>`.

*Source: [StateGraph.tsx:934–956](../../../../../packages/studio/src/page/StateGraph.tsx#L934-L956)*

### `ComposerShell(title, file, diffPreview, canApply, onApply, onClose, children)`

*Accepts props `title` (`string`), `file` (`string`), `diffPreview` (`string`), `canApply` (`boolean`), `onApply` (`() => void`), `onClose` (`() => void`), and `children` (`ReactNode`).*

Renders a `<div>` view, composed of `<IconButton>`, `<InspectorSection>`, `<Button>`.

*Source: [StateGraph.tsx:958–995](../../../../../packages/studio/src/page/StateGraph.tsx#L958-L995)*

### `EdgeInspector(spec, graph, edge, sim)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), `edge` (`GraphEdge`), and `sim` (`SimState`).*

- Sets `fromLabel` to `graph.nodes.find((n) => n.id === edge.from)?.label ?? edge.from`.
- Sets `toLabel` to `graph.nodes.find((n) => n.id === edge.to)?.label ?? edge.to`.
- Calls `ruleProseFor(spec, edge.ruleKey)` (as `prose`).
- Sets `simEv` to `sim.data.enabledEvents?.find((e) => e.name === edge.name)` when `sim.kind` is "ready", otherwise `…`.
- Sets `clauses` to `edge.guardExpr ? [...new Set(edge.guardExpr.split(/\s+and\s+/).map((c) => c.trim())…`.
- Sets `preservedCount` to `graph.globalInvariants.length + graph.stepRules.length`.
- Renders a `<div>` view, composed of `<IconButton>`, `<Markdown>`, `<InspectorSection>`, `<Quint>`, `<RuleLinkList>`, iterating over `clauses`.

*Source: [StateGraph.tsx:997–1095](../../../../../packages/studio/src/page/StateGraph.tsx#L997-L1095)*

### `NodeInspector(spec, graph, node, activeNode?, onSelectEdge, onStartTransition)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), `node` (`GraphNode`), optional `activeNode` (`string`), `onSelectEdge` (`(edgeId: string) => void`), and `onStartTransition` (`(from: string) => void`).*

- Calls `graph.edges.filter((e) => e.from === node.id)` (as `outgoing`).
- Calls `graph.edges.filter((e) => e.to === node.id && e.from !== node.id)` (as `incoming`).
- Calls `(graph.stateType ?? "s")[0].toLowerCase()` (as `stateParam`).
- Sets `stateType` to `graph.stateType ?? "State"`.
- Sets `defaultStory` to `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title ?? spec.outli…`.
- Sets `stateCond` to ``${stateParam}.${graph.statusField} == ${node.id}`` when `graph.statusField`, otherwise `node.predi…`.
- Sets `scaffoldInvariant` to `() => { const clean = node.id.replace(/[^A-Za-z0-9]/g, ""); const heading = uniqueR…`.
- Sets `scaffoldGoal` to `() => { const clean = node.id.replace(/[^A-Za-z0-9]/g, ""); const heading = uniqueR…`.
- Renders a `<div>` view, composed of `<Button>`, `<Icon>`, `<InspectorSection>`, `<EdgeLinkList>`, iterating over `node.invariants`.

*Source: [StateGraph.tsx:1097–1200](../../../../../packages/studio/src/page/StateGraph.tsx#L1097-L1200)*

### `TransitionComposer(spec, graph, initialFrom, initialTo, onDraftChange, onClose)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), `initialFrom` (`string`), `initialTo` (`string`), `onDraftChange` (`(draft: DraftEdge) => void`), and `onClose` (`() => void`).*

- Sets `defaultStory` to `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title ?? spec.outli…`.
- Tracks UI state `name` (initially `"transition"`).
- Tracks UI state `sender` (initially `graph.roles[graph.roles.length - 1] ?? ""`).
- Tracks UI state `from` (initially `initialFrom`).
- Tracks UI state `to` (initially `initialTo`).
- Tracks UI state `story` (initially `defaultStory`).
- Tracks UI state `headingOverride` (initially `null`).
- Tracks UI state `guardOverride` (initially `null`).
- Tracks UI state `updateOverride` (initially `null`).
- Sets `stateType` to `graph.stateType ?? "State"`.
- Calls `stateType[0].toLowerCase()` (as `stateParam`).
- Sets `cleanName` to `name.trim().replace(/[^A-Za-z0-9_]/g, "") || "transition"`.
- Calls `cap(cleanName)` (as `capName`).
- Sets `hasRoles` to `graph.roles.length > 0`.
- Sets `senderParam` to ``, by: ${graph.roleType ?? "Role"}`` when `hasRoles`, otherwise `""`.
- Sets `defaultHeading` to ``${sender} can ${cleanName} from ${from} to ${to}`` when `sender`, otherwise ``${capName} moves fro…`.
- Sets `defaultGuard` to `[ ...(hasRoles && sender.trim() ? [`by == ${sender.trim()}`] : []), ...(graph.statu…`.
- Sets `defaultUpdate` to `graph.statusField && to.trim() ? `{ ...${stateParam}, ${graph.statusField}: ${to.tr…`.
- Sets `heading` to `headingOverride ?? defaultHeading`.
- Sets `guardExpr` to `guardOverride ?? defaultGuard`.
- Sets `updateExpr` to `updateOverride ?? defaultUpdate`.
- Calls `[ `pure def can${capName}(${stateParam}: ${stateType}${senderParam}): bool =`, ` ${guar…` (as `quint`).
- Calls `[ `+ ### ${heading}`, "+", "+ ```quint", ...quint.split("\n").map((l) => `+ ${l}`), "+ …` (as `diffPreview`).
- Sets `updateDraft` to `(next: DraftEdge) => onDraftChange(next)`.
- Calls `spec.outline.stories.map((s) => s.title.trim()).filter(Boolean)` (as `storyTitles`).
- Calls `graph.nodes.map((n) => n.id)` (as `nodeIds`).
- Sets `handleApply` to `() => { if (!heading.trim() || !cleanName) return; const ok = addRuleFromGraph(spec…`.
- Renders a `<ComposerShell>` component, composed of `<ComposerField>`, `<Button>`, iterating over `graph.roles`, `nodeIds.slice(0, 5)`, and `storyTitles.slice(0, 4)`.

*Source: [StateGraph.tsx:1202–1365](../../../../../packages/studio/src/page/StateGraph.tsx#L1202-L1365)*

### `StateComposer(spec, graph, onClose)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), and `onClose` (`() => void`).*

- Sets `defaultStory` to `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title ?? spec.outli…`.
- Tracks UI state `stateName` (initially `"NewState"`).
- Tracks UI state `story` (initially `defaultStory`).
- Tracks UI state `headingOverride` (initially `null`).
- Tracks UI state `invOverride` (initially `null`).
- Calls `cap(stateName.trim().replace(/[^A-Za-z0-9_]/g, "") || "NewState")` (as `cleanState`).
- Sets `stateType` to `graph.stateType ?? "State"`.
- Calls `stateType[0].toLowerCase()` (as `stateParam`).
- Sets `field` to `graph.statusField ?? "status"`.
- Sets `heading` to `headingOverride ?? `A ${stateType.toLowerCase()} can be ${cleanState.toLowerCase()}``.
- Sets `invExpr` to `invOverride ?? `${stateParam}.${field} == ${cleanState}``.
- Sets `quint` to ``pure def sometimes${cleanState}(${stateParam}: ${stateType}): bool =\n ${invExpr}``.
- Calls `[`+ ### ${heading}`, "+", "+ ```quint", ...quint.split("\n").map((l) => `+ ${l}`), "+ `…` (as `diffPreview`).
- Sets `handleApply` to `() => { if (!heading.trim()) return; const prose = `Introduces the \`${cleanState}\…`.
- Renders a `<ComposerShell>` component, composed of `<ComposerField>`.

*Source: [StateGraph.tsx:1367–1405](../../../../../packages/studio/src/page/StateGraph.tsx#L1367-L1405)*

### `OverviewInspector(spec, graph, onSelectNode, onSelectEdge)`

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph`), `onSelectNode` (`(id: string) => void`), and `onSelectEdge` (`(id: string) => void`).*

Renders a `<div>` view, composed of `<InspectorSection>`, `<Button>`, `<EdgeLinkList>`, `<RuleLinkList>`, iterating over `graph.stateFields` and `graph.nodes`.

*Source: [StateGraph.tsx:1407–1473](../../../../../packages/studio/src/page/StateGraph.tsx#L1407-L1473)*

### `SimulatorDock(graph, sim, stepping, paramDrafts, onParamChange, onStep, onReset)`

--- Live Simulator Dock ----------------------------------------------------------------------------------------

*Accepts props `graph` (`SpecModelGraph`), `sim` (`SimState`), `stepping` (`boolean`), `paramDrafts` (`Record<string, string>`), `onParamChange` (`(key: string, value: string) => void`), `onStep` (`(ev: NonNullable<SimResult["enabledEvents"]>[number]) => vo…`), and `onReset` (`() => void`).*

- Calls `useMemo(() => new Map(graph.edges.map((e) => [e.name, e])), [graph.edges])` (as `edgeByName`).
- If `sim.kind` is "loading", renders a `<div>` view.
- If `sim.kind` is "unavailable", renders a `<div>` view, with conditional content.
- Sets `{ data, stepCount }` to `sim`.
- Calls `(data.enabledEvents ?? []).filter((e) => e.allowed)` (as `enabled`).
- Renders a `<div>` view, composed of `<Input>`, `<Button>`, `<Icon>`, `<IconButton>`, iterating over `scalarParams`.

*Source: [StateGraph.tsx:1477–1568](../../../../../packages/studio/src/page/StateGraph.tsx#L1477-L1568)*

### `defaultInspectorFor(graph, focusNode?, focusEdge?)`

--- Main StateGraph Workspace ----------------------------------------------------------------------------------

*Takes `graph` (`SpecModelGraph | undefined`), optional `focusNode` (`string`), and optional `focusEdge` (`string`); returns `InspectorMode`.*

- Returns `{ kind: "overview" }` if `graph` is missing or false.
- **If** `focusEdge`:
  - Finds the matching item in `graph.edges` ((e) => e.id === focusEdge || e.name === focusEdge) (as `match`).
  - Returns `{ kind: "edge", edgeId: match.id }` if `match`.
- **If** `focusNode`:
  - Finds the matching item in `graph.nodes` ((n) => n.id === focusNode) (as `match`).
  - Returns `{ kind: "node", nodeId: match.id }` if `match`.
- Sets `preferred` to `graph.edges.find((e) => !e.selfLoop) ?? graph.edges[0]`.
- Returns `{ kind: "edge", edgeId: preferred.id }` if `preferred`.
- Returns `{ kind: "node", nodeId: graph.nodes[0].id }` if `graph.nodes[0]`.
- Returns `{ kind: "overview" }`.

*Source: [StateGraph.tsx:1572–1586](../../../../../packages/studio/src/page/StateGraph.tsx#L1572-L1586)*

### `StateGraph(spec, graph)`

Interactive state machine view: toolbar, SVG canvas, live simulator dock, and contextual inspector/composer.

*Accepts props `spec` (`Working`) and `graph` (`SpecModelGraph | undefined`).*

- Tracks UI state `overlays` (initially `{ guards: true, invariants: true, liveness: true }`).
- Tracks UI state `inspectorOpen` (initially `true`).
- Sets `focusKey` to ``${spec.file}|${S.focusNode ?? ""}|${S.focusEdge ?? ""}``.
- Tracks UI state `savedInspector` (initially `undefined`).
- Tracks UI state `draftEdge` (initially `undefined`).
- Tracks UI state `paramDrafts` (initially `{}`).
- Sets `moduleName` to `graph?.module ?? S.snap?.specs.find((s) => s.file === spec.file)?.module`.
- Sets `isLibrary` to `!graph || graph.projectionKind === "library"`.
- Calls `useModelSim(moduleName, !isLibrary)` (as `{ sim: simData, loading: simLoading, bu…`).
- Sets `inspector` to `savedInspector.mode` when `savedInspector?.forKey` is `focusKey`, otherwise `defaultInspectorFor(gra…`.
- Sets `setInspector` to `(mode: InspectorMode) => { setSavedInspector({ forKey: focusKey, mode }); if (mode.…`.
- If `graph` is missing or false or `graph.projectionKind` is "library", renders a `<div>` view, composed of `<EmptyState>`, `<Button>`.
- Sets `sim` to `{ kind: "unavailable" }` when `moduleName` is missing or false, otherwise `simLoading ? { kind: "loading" } : simData?…`.
- Sets `activeNode` to `sim.data.activeNode` when `sim.kind` is "ready", otherwise `graph.nodes.find((n) => n.initial)?.id`.
- Sets `selectedEdgeId` to `inspector.edgeId` when `inspector.kind` is "edge", otherwise `undefined`.
- Sets `selectedNodeId` to `inspector.nodeId` when `inspector.kind` is "node", otherwise `undefined`.
- Sets `uniqueTransitionCount` to `new Set(graph.edges.map((e) => e.name)).size`.
- Sets `openTransitionComposer` to `(from?: string) => { const startFrom = from ?? activeNode ?? graph.nodes[0]?.id ?? …`.
- Sets `handleStep` to `(ev: NonNullable<SimResult["enabledEvents"]>[number]) => { if (!moduleName || sim.k…`.
- Sets `handleReset` to `() => { if (!moduleName) return; setParamDrafts({}); void reset(); }`.
- Sets `selectedEdgeObj` to `graph.edges.find((e) => e.id === selectedEdgeId)` when `selectedEdgeId`, otherwise `undefined`.
- Sets `selectedNodeObj` to `graph.nodes.find((n) => n.id === selectedNodeId)` when `selectedNodeId`, otherwise `undefined`.
- Renders a "Graph overlays" `<div>` view, composed of `<Tooltip>`, `<Icon>`, `<Button>`, `<InspectorToggle>`, `<StateGraphCanvas>`, `<SimulatorDock>`.

*Source: [StateGraph.tsx:1589–1785](../../../../../packages/studio/src/page/StateGraph.tsx#L1589-L1785)*
