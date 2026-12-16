# Module Specification: `StateGraph.tsx`

- **Source:** `packages/studio/src/page/StateGraph.tsx` (TypeScript, rev `ea64e09fe9f1`)
- **Coverage:** 44 explained · 0 partial · 0 opaque (44 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `GraphOverlays` | `guards?: boolean`, `invariants?: boolean`, `liveness?: boolean` | `StateGraph.tsx:L10-L14` |
| interface | `DraftEdge` | `name: string`, `from: string`, `to: string`, `sender?: string` | `StateGraph.tsx:L16-L21` |
| interface | `StateGraphCanvasProps` | `graph: SpecModelGraph`, `activeNode?: string`, `selectedNode?: string`, `selectedEdge?: string`, `highlightTransitions?: string[]`, `showOverlays?: GraphOverlays`, `draftEdge?: DraftEdge`, `onSelectNode?: (nodeId: string) => void`, `onSelectEdge?: (edgeId: string) => void`, `compact?: boolean` | `StateGraph.tsx:L23-L34` |
| interface | `Box` | `x: number`, `y: number`, `w: number`, `h: number` | `StateGraph.tsx:L36-L41` |
| interface | `PositionedNode` | `node: GraphNode` | `StateGraph.tsx:L43-L45` |
| interface | `EdgePill` | `id: string`, `edgeId?: string`, `text: string`, `x: number`, `y: number`, `w: number`, `h: number`, `tone: "default" \| "selected" \| "liveness" \| "draft"` | `StateGraph.tsx:L47-L56` |
| interface | `PositionedEdge` | `id: string`, `edgeIds: string[]`, `path: string`, `tone: "default" \| "selected" \| "liveness" \| "draft"`, `dashed: boolean`, `pills: EdgePill[]` | `StateGraph.tsx:L58-L65` |
| interface | `GraphLayout` | `width: number`, `height: number`, `nodes: PositionedNode[]`, `edges: PositionedEdge[]`, `initialMarker?: { cx: number; cy: number; path: string }` | `StateGraph.tsx:L67-L73` |
| type | `InspectorMode` | \| { kind: "edge"; edgeId: string } \| { kind: "node"; nodeId: string } \| { kind: "compose-transition"; from: string; to:… | `StateGraph.tsx:L75-L80` |
| type | `SimState` | \| { kind: "loading" } \| { kind: "unavailable"; reason?: string } \| { kind: "ready"; data: SimResult; stepCount: number } | `StateGraph.tsx:L82-L85` |

## Behaviors

### `edgeHighlighted` (function)

- **Inputs:** `edge: GraphEdge`, `list: string[] | undefined`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!list?.length`:
   1. Returns `false`.
2. Sets `targets` to `new Set(list.flatMap((n) => [n, transitionNameFromGuard(n)]))`.
3. Returns `targets.has(edge.name) || (edge.guard !== undefined && targets.has(edge.guard))`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L87-L91`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/StateGraph.tsx:87-91` (offsets `2221..2509`, hash `3f1097fd8cc0`)

</details>

### `cleanExpr` (function)

- **Inputs:** `expr: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `expr .replace(/^not\s*\(\s*([^()]+?)\s*==\s*([^()]+?)\s*\)$/, "$1 != $2") .replace(/\b[…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L93-L99`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/StateGraph.tsx:93-99` (offsets `2511..2712`, hash `b7e4e712fb3c`)

</details>

### `escapeRegExp` (function)

- **Inputs:** `s: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L101-L103`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/StateGraph.tsx:101-103` (offsets `2714..2809`, hash `4c6310d2cd2f`)

</details>

### `shortGuardSnippet` (function)

- **Inputs:** `edge: GraphEdge`, `statusField?: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `edge.condition`:
   1. Stores as `cond`: Calls `cleanExpr(edge.condition)`.
   2. Returns result of: Calls `clip(cond, 14)`.
2. **If** `!edge.guardExpr`:
   1. Returns `""`.
3. Sets `statusRe` to `statusField ? new RegExp(`^\\w+\\.${escapeRegExp(statusField)}\\s*==`) : undefined`.
4. Stores as `clauses`: Calls `edge.guardExpr.split(/\s+and\s+/).map((c) => c.trim()).filter((c) => { if (/^by\s*==/.t…`.
5. Sets `first` to `clauses[0] ? cleanExpr(clauses[0]) : ""`.
6. Returns result of: Calls `clip(first, 14)`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L105-L121`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/StateGraph.tsx:105-121` (offsets `2811..3515`, hash `a83ea7aed91f`)

</details>

### `formatEdgeLabel` (function)

- **Inputs:** `edge: GraphEdge`, `showGuards: boolean`, `statusField?: string`, `compactLabel: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `parts` to `[edge.name]`.
2. **If** `showGuards`:
   1. Sets `cond` to `compactLabel && !edge.condition ? "" : shortGuardSnippet(edge, statusField)`.
   2. **If** `cond`:
      1. Calls `parts.push(`[${cond}]`)`.
3. **If** `edge.sender && !compactLabel && parts.join(" ").length + edge.sender.length + 3…`:
   1. Calls `parts.push(`(${edge.sender})`)`.
4. Returns result of: Calls `parts.join(" ")`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L123-L133`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/StateGraph.tsx:123-133` (offsets `3517..3982`, hash `413f3a4300dd`)

</details>

### `pillWidth` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.max(54, Math.ceil(text.length * 7.2 + 20))`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L135-L137`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/studio/src/page/StateGraph.tsx:135-137` (offsets `3984..4086`, hash `505c9007c467`)

</details>

### `clipToBox` (function)

- **Inputs:** `box: Box`, `fromX: number`, `fromY: number`, `toX: number`, `toY: number`, `pad: number`
- **Contract (declared/inferred):** Returns `[number, number]`

**Execution sequence:**
1. Sets `dx` to `toX - fromX`.
2. Sets `dy` to `toY - fromY`.
3. **If** `Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001`:
   1. Returns `[fromX, fromY]`.
4. Sets `hw` to `box.w / 2 + pad`.
5. Sets `hh` to `box.h / 2 + pad`.
6. Sets `cx` to `box.x + box.w / 2`.
7. Sets `cy` to `box.y + box.h / 2`.
8. Sets `tx` to `Math.abs(dx) > 0.001 ? hw / Math.abs(dx) : Number.POSITIVE_INFINITY`.
9. Sets `ty` to `Math.abs(dy) > 0.001 ? hh / Math.abs(dy) : Number.POSITIVE_INFINITY`.
10. Stores as `t`: Calls `Math.min(tx, ty)`.
11. Returns `[cx + dx * t, cy + dy * t]`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L139-L151`, status: explained)</summary>

- Raw return type: `[number, number]`
- Source span: `packages/studio/src/page/StateGraph.tsx:139-151` (offsets `4088..4689`, hash `ba94dc7bdcd6`)

</details>

### `segmentHitsBox` (function)

- **Inputs:** `x1: number`, `y1: number`, `x2: number`, `y2: number`, `box: Box`, `margin: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `minX` to `box.x - margin`.
2. Sets `maxX` to `box.x + box.w + margin`.
3. Sets `minY` to `box.y - margin`.
4. Sets `maxY` to `box.y + box.h + margin`.
5. **Loops (for)** over `let i = 1; i <= 7; i++`:
   1. Sets `t` to `i / 8`.
   2. Sets `px` to `x1 + (x2 - x1) * t`.
   3. Sets `py` to `y1 + (y2 - y1) * t`.
   4. **If** `px >= minX && px <= maxX && py >= minY && py <= maxY`:
      1. Returns `true`.
6. Returns `false`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L153-L165`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/StateGraph.tsx:153-165` (offsets `4691..5160`, hash `a3ad420a7390`)

</details>

### `layoutEnumNodes` (function)

- **Inputs:** `graph: SpecModelGraph`, `showInv: boolean`, `compact: boolean`
- **Contract (declared/inferred):** Returns `PositionedNode[]`

**Execution sequence:**
1. Sets `{ nodes, edges }` to `graph`.
2. **If** `!nodes.length`:
   1. Returns `[]`.
3. Sets `w` to `compact ? 158 : 178`.
4. Sets `h` to `showInv ? (compact ? 74 : 84) : (compact ? 50 : 56)`.
5. Sets `colStep` to `compact ? 304 : 368`.
6. Sets `rowStep` to `compact ? 176 : 208`.
7. Sets `outMap` to `new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set()]))`.
8. Sets `inMap` to `new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set()]))`.
9. **Loops (for-of)** over `const e of edges`:
   1. **If** `e.from === e.to`:
      1. **[Opaque expression]** `continue;` (`StateGraph.tsx:L178`).
   2. Calls `outMap.get(e.from)?.add(e.to)`.
   3. Calls `inMap.get(e.to)?.add(e.from)`.
10. Sets `init` to `nodes.find((n) => n.initial) ?? nodes[0]`.
11. Sets `depth` to `new Map<string, number>([[init.id, 0]])`.
12. Sets `queue` to `[init.id]`.
13. **Loops (while)** over `queue.length`:
   1. Stores as `cur`: Calls `queue.shift()`.
   2. Stores as `d`: Calls `depth.get(cur)`.
   3. **Loops (for-of)** over `const next of outMap.get(cur) ?? []`:
      1. **If** `!depth.has(next)`:
         1. Mutates state: Stores `next` → `d + 1` in `depth`.
         2. Calls `queue.push(next)`.
14. Stores as `maxD`: Calls `Math.max(0, ...depth.values())`.
15. **Loops (for-of)** over `const n of nodes`:
   1. **If** `!depth.has(n.id)`:
      1. Mutates state: Stores `n.id` → `maxD + 1` in `depth`.
16. Sets `coords` to `new Map<string, { col: number; row: number }>()`.
17. **If** `nodes.length <= 3`:
   1. Calls `nodes.forEach((n, i) => coords.set(n.id, { col: i, row: 0 }))`.
   **Otherwise:**
      1. Sets `usedTop` to `new Set<string>()`.
      2. Sets `mainNodes` to `[]`.
      3. **Loops (for-of)** over `const n of nodes`:
         1. Stores as `d`: Calls `depth.get(n.id)`.
         2. Sets `outs` to `[...(outMap.get(n.id) ?? [])]`.
         3. Sets `ins` to `[...(inMap.get(n.id) ?? [])]`.
         4. Sets `bidirHost` to `d >= 2 && outs.length === 1 && ins.includes(outs[0]) && depth.get(outs[0]) === d - …`.
         5. **If** `bidirHost && !usedTop.has(bidirHost)`:
            1. Calls `usedTop.add(bidirHost)`.
            2. Mutates state: Stores `n.id` → `{ col: depth.get(bidirHost)!, row: -1 }` in `coords`.
            3. **[Opaque expression]** `continue;` (`StateGraph.tsx:L213`).
         6. Sets `returnsEarly` to `d >= 2 && outs.length > 0 && outs.every((t) => (depth.get(t) ?? 0) < d - 1)`.
         7. **If** `returnsEarly && ins.length > 0`:
            1. Sets `avgCol` to `((depth.get(ins[0]) ?? d - 1) + (depth.get(outs[0]) ?? 0)) / 2`.
            2. Mutates state: Stores `n.id` → `{ col: avgCol, row: 1 }` in `coords`.
            3. **[Opaque expression]** `continue;` (`StateGraph.tsx:L219`).
         8. Calls `mainNodes.push(n)`.
      4. Sets `byCol` to `new Map<number, GraphNode[]>()`.
      5. **Loops (for-of)** over `const n of mainNodes`:
         1. Stores as `c`: Calls `Math.min(depth.get(n.id)!, 3)`.
         2. Mutates state: Stores `c` → `[...(byCol.get(c) ?? []), n]` in `byCol`.
      6. **Loops (for-of)** over `const [col, group] of byCol`:
         1. Calls `group.forEach((n, idx) => { const row = group.length === 1 ? 0 : idx - (group.length - …`.
18. Stores as `raw`: Calls `nodes.map((node) => { const c = coords.get(node.id) ?? { col: 0, row: 0 }; return { nod…`.
19. Stores as `minX`: Calls `Math.min(...raw.map((n) => n.x))`.
20. Stores as `minY`: Calls `Math.min(...raw.map((n) => n.y))`.
21. Sets `padX` to `compact ? 52 : 68`.
22. Sets `padY` to `compact ? 64 : 76`.
23. Returns result of: Calls `raw.map((n) => ({ ...n, x: Math.round(n.x - minX + padX), y: Math.round(n.y - minY + pa…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L167-L246`, status: explained)</summary>

- Raw return type: `PositionedNode[]`
- Source span: `packages/studio/src/page/StateGraph.tsx:167-246` (offsets `5162..8212`, hash `7a0ee8aea630`)

</details>

### `layoutProjectedNodes` (function)

- **Inputs:** `graph: SpecModelGraph`, `compact: boolean`
- **Contract (declared/inferred):** Returns `PositionedNode[]`

**Execution sequence:**
1. Sets `w` to `compact ? 186 : 206`.
2. Sets `h` to `compact ? 72 : 80`.
3. Sets `colStep` to `compact ? 356 : 420`.
4. Sets `rowStep` to `compact ? 216 : 244`.
5. Sets `padX` to `compact ? 48 : 64`.
6. Sets `padY` to `compact ? 64 : 76`.
7. Returns result of: Calls `graph.nodes.map((node, i) => ({ node, x: padX + (i % 2) * colStep, y: padY + Math.floor…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L248-L262`, status: explained)</summary>

- Raw return type: `PositionedNode[]`
- Source span: `packages/studio/src/page/StateGraph.tsx:248-262` (offsets `8214..8664`, hash `661f9704e76c`)

</details>

### `resolvePillOverlaps` (function)

- **Inputs:** `pills: EdgePill[]`, `nodes: PositionedNode[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `pillMargin` to `8`.
2. Sets `nodeMargin` to `8`.
3. **Loops (for)** over `let pass = 0; pass < 40; pass++`:
   1. Sets `moved` to `false`.
   2. **Loops (for)** over `let i = 0; i < pills.length; i++`:
      1. **Loops (for)** over `let j = i + 1; j < pills.length; j++`:
         1. Sets `a` to `pills[i]`.
         2. Sets `b` to `pills[j]`.
         3. Sets `ox` to `(a.w + b.w) / 2 + pillMargin - Math.abs(a.x - b.x)`.
         4. Sets `oy` to `(a.h + b.h) / 2 + pillMargin - Math.abs(a.y - b.y)`.
         5. **If** `ox > 0 && oy > 0`:
            1. **If** `ox < oy * 0.7`:
               1. Sets `shift` to `Math.ceil(ox / 2) + 1`.
               2. **If** `a.x <= b.x`:
                  1. Mutates state: a.x -= shift.
                  2. Mutates state: b.x += shift.
                  **Otherwise:**
                     1. Mutates state: a.x += shift.
                     2. Mutates state: b.x -= shift.
               **Otherwise:**
                  1. Sets `shift` to `Math.ceil(oy / 2) + 1`.
                  2. **If** `a.y <= b.y`:
                     1. Mutates state: a.y -= shift.
                     2. Mutates state: b.y += shift.
                     **Otherwise:**
                        1. Mutates state: a.y += shift.
                        2. Mutates state: b.y -= shift.
            2. Mutates state: moved = true.
      2. Sets `p` to `pills[i]`.
      3. **Loops (for-of)** over `const n of nodes`:
         1. Sets `nx` to `n.x + n.w / 2`.
         2. Sets `ny` to `n.y + n.h / 2`.
         3. Sets `ox` to `(p.w + n.w) / 2 + nodeMargin - Math.abs(p.x - nx)`.
         4. Sets `oy` to `(p.h + n.h) / 2 + nodeMargin - Math.abs(p.y - ny)`.
         5. **If** `ox > 0 && oy > 0`:
            1. **If** `oy <= ox`:
               1. Mutates state: p.y += p.y <= ny ? -(oy + 3) : oy + 3.
               **Otherwise:**
                  1. Mutates state: p.x += p.x <= nx ? -(ox + 3) : ox + 3.
            2. Mutates state: moved = true.
   3. **If** `!moved`:
      1. **[Opaque expression]** `break;` (`StateGraph.tsx:L301`).

<details>
<summary>Details & Provenance (`StateGraph.tsx:L264-L303`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/StateGraph.tsx:264-303` (offsets `8666..10090`, hash `88971c582794`)

</details>

### `translateSvgPath` (function)

- **Inputs:** `d: string`, `dx: number`, `dy: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x: string, y: string) => `${Numbe…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L305-L307`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/StateGraph.tsx:305-307` (offsets `10092..10292`, hash `3738fe2d7ae5`)

</details>

### `buildRoutedEdges` (function)

- **Inputs:** `graph: SpecModelGraph`, `positioned: PositionedNode[]`, `opts: { showGuards: boolean; showLiveness: boolean; d…`
- **Contract (declared/inferred):** Returns `PositionedEdge[]`

**Execution sequence:**
1. Sets `nodeMap` to `new Map(positioned.map((n) => [n.node.id, n]))`.
2. Sets `bundles` to `new Map<string, GraphEdge[]>()`.
3. **Loops (for-of)** over `const e of graph.edges`:
   1. **If** `!nodeMap.has(e.from) || !nodeMap.has(e.to)`:
      1. **[Opaque expression]** `continue;` (`StateGraph.tsx:L317`).
   2. Sets `key` to ``${e.from}-->${e.to}``.
   3. Mutates state: Stores `key` → `[...(bundles.get(key) ?? []), e]` in `bundles`.
4. Sets `graphCx` to `positioned.reduce((s, n) => s + n.x + n.w / 2, 0) / Math.max(1, positioned.length)`.
5. Sets `graphCy` to `positioned.reduce((s, n) => s + n.y + n.h / 2, 0) / Math.max(1, positioned.length)`.
6. Sets `routed` to `[]`.
7. **Loops (for-of)** over `const [key, list] of bundles`:
   1. Stores as `fromBox`: Calls `nodeMap.get(list[0].from)`.
   2. Stores as `toBox`: Calls `nodeMap.get(list[0].to)`.
   3. Sets `isSelf` to `fromBox === toBox`.
   4. Sets `hasReverse` to `!isSelf && bundles.has(`${list[0].to}-->${list[0].from}`)`.
   5. Sets `liveEdge` to `opts.showLiveness ? list.find((e) => e.liveness) : undefined`.
   6. Sets `tone` to `liveEdge ? "liveness" : "default"`.
   7. Stores as `dashed`: Calls `Boolean(liveEdge)`.
   8. Sets `path` to `undefined`.
   9. Sets `lx` to `undefined`.
   10. Sets `ly` to `undefined`.
   11. Sets `selfDir` to `-1`.
   12. **If** `isSelf`:
      1. Sets `cx` to `fromBox.x + fromBox.w / 2`.
      2. Stores as `blockedAbove`: Calls `positioned.some((n) => n !== fromBox && Math.abs((n.x + n.w / 2) - cx) < fromBox.w * 0.…`.
      3. **If** `!blockedAbove`:
         1. Sets `y0` to `fromBox.y`.
         2. Mutates state: path = `M ${cx - 26},${y0} C ${cx - 42},${y0 - 52} ${cx + 42},${y0….
         3. Mutates state: lx = Math.round(cx).
         4. Mutates state: ly = Math.round(y0 - 44).
         5. Mutates state: selfDir = -1.
         **Otherwise:**
            1. Sets `y0` to `fromBox.y + fromBox.h`.
            2. Stores as `hasBottomLeft`: Calls `positioned.some((n) => n !== fromBox && n.y > fromBox.y && n.x + n.w / 2 < cx)`.
            3. Stores as `hasBottomRight`: Calls `positioned.some((n) => n !== fromBox && n.y > fromBox.y && n.x + n.w / 2 > cx)`.
            4. Sets `shiftRight` to `hasBottomLeft && !hasBottomRight ? 38 : 0`.
            5. Sets `ax` to `cx + shiftRight * 0.5`.
            6. Mutates state: path = `M ${Math.round(ax - 24)},${y0} C ${Math.round(ax - 32)},${….
            7. Mutates state: lx = Math.round(cx + shiftRight).
            8. Mutates state: ly = Math.round(y0 + 46).
            9. Mutates state: selfDir = 1.
      **Otherwise:**
         1. Sets `ax` to `fromBox.x + fromBox.w / 2`.
         2. Sets `ay` to `fromBox.y + fromBox.h / 2`.
         3. Sets `bx` to `toBox.x + toBox.w / 2`.
         4. Sets `by` to `toBox.y + toBox.h / 2`.
         5. Sets `dx` to `bx - ax`.
         6. Sets `dy` to `by - ay`.
         7. Sets `dist` to `Math.hypot(dx, dy) || 1`.
         8. Sets `nx` to `-dy / dist`.
         9. Sets `ny` to `dx / dist`.
         10. Stores as `hitsOther`: Calls `positioned.some((n) => n !== fromBox && n !== toBox && segmentHitsBox(ax, ay, bx, by, n…`.
         11. Sets `bow` to `0`.
         12. **If** `hasReverse`:
            1. Mutates state: bow = 48.
            **Otherwise:**
               1. **If** `hitsOther`:
                  1. Sets `mx` to `(ax + bx) / 2`.
                  2. Sets `my` to `(ay + by) / 2`.
                  3. Sets `side` to `(mx - graphCx) * nx + (my - graphCy) * ny >= 0 ? 1 : -1`.
                  4. Mutates state: bow = 78 * side.
                  **Otherwise:**
                     1. **If** `Math.abs(dx) > 40 && Math.abs(dy) > 40`:
                        1. Mutates state: bow = 26.
         13. Sets `ctrlX` to `(ax + bx) / 2 + nx * bow`.
         14. Sets `ctrlY` to `(ay + by) / 2 + ny * bow`.
         15. Stores as `[sx, sy]`: Calls `clipToBox(fromBox, ax, ay, ctrlX, ctrlY, 1)`.
         16. Stores as `[ex, ey]`: Calls `clipToBox(toBox, bx, by, ctrlX, ctrlY, 5)`.
         17. Mutates state: path = Math.abs(bow) < 1 ? `M ${Math.round(sx)},${Math.round(sy)} ….
         18. Sets `apexX` to `0.25 * sx + 0.5 * ctrlX + 0.25 * ex`.
         19. Sets `apexY` to `0.25 * sy + 0.5 * ctrlY + 0.25 * ey`.
         20. Sets `push` to `hasReverse ? 16 : Math.abs(bow) < 1 ? 0 : 10`.
         21. Mutates state: lx = Math.round(apexX + nx * push).
         22. Mutates state: ly = Math.round(apexY + ny * push).
   13. Sets `pills` to `[]`.
   14. **If** `isSelf && list.length <= 3`:
      1. Calls `list.forEach((e, idx) => { const text = formatEdgeLabel(e, opts.showGuards, graph.statu…`.
      **Otherwise:**
         1. **If** `list.length <= 2`:
            1. Calls `list.forEach((e, idx) => { const text = formatEdgeLabel(e, opts.showGuards, graph.statu…`.
            **Otherwise:**
               1. Sets `joined` to ``${list.slice(0, 2).map((e) => e.name).join(" · ")} +${list.length - 2}``.
               2. Calls `pills.push({ id: `${key}#group`, edgeId: list[0].id, text: joined, x: lx, y: ly, w: pil…`.
   15. **If** `liveEdge?.liveness`:
      1. Sets `lText` to `liveEdge.liveness.within !== undefined ? `↝ within ${liveEdge.liveness.within}` : `…`.
      2. Calls `pills.push({ id: `${key}#live`, text: lText, x: lx, y: ly + 26, w: pillWidth(lText), h:…`.
   16. Calls `routed.push({ id: key, edgeIds: list.map((e) => e.id), path, tone, dashed, pills })`.
8. **If** `opts.draftEdge && nodeMap.has(opts.draftEdge.from) && nodeMap.has(opts.draftEdg…`:
   1. Stores as `f`: Calls `nodeMap.get(opts.draftEdge.from)`.
   2. Stores as `t`: Calls `nodeMap.get(opts.draftEdge.to)`.
   3. Sets `ax` to `f.x + f.w / 2`.
   4. Sets `ay` to `f.y + f.h / 2`.
   5. Sets `bx` to `t.x + t.w / 2`.
   6. Sets `by` to `t.y + t.h / 2`.
   7. Sets `label` to ``+ ${opts.draftEdge.name || "transition"}${opts.draftEdge.sender ? ` (${opts.draftE…`.
   8. **If** `f === t`:
      1. Sets `y0` to `f.y + f.h`.
      2. Calls `routed.push({ id: "__draft__", edgeIds: [], tone: "draft", dashed: true, path: `M ${ax …`.
      **Otherwise:**
         1. Stores as `maxY`: Calls `Math.max(...positioned.map((n) => n.y + n.h))`.
         2. Stores as `ctrlX`: Calls `Math.round((ax + bx) / 2)`.
         3. Stores as `ctrlY`: Calls `Math.round(maxY + 104)`.
         4. Stores as `[sx, sy]`: Calls `clipToBox(f, ax, ay, ctrlX, ctrlY, 1)`.
         5. Stores as `[ex, ey]`: Calls `clipToBox(t, bx, by, ctrlX, ctrlY, 5)`.
         6. Stores as `py`: Calls `Math.round(maxY + 48)`.
         7. Calls `routed.push({ id: "__draft__", edgeIds: [], tone: "draft", dashed: true, path: `M ${Mat…`.
9. Calls `resolvePillOverlaps(routed.flatMap((r) => r.pills), positioned)`.
10. Returns `routed`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L309-L454`, status: explained)</summary>

- Raw return type: `PositionedEdge[]`
- Source span: `packages/studio/src/page/StateGraph.tsx:309-454` (offsets `10294..17165`, hash `af82d401d07a`)

</details>

### `layoutTopology` (function)

- **Inputs:** `graph: SpecModelGraph`, `opts: { showGuards: boolean; draftEdge?: DraftEdge; c…`
- **Contract (declared/inferred):** Returns `GraphLayout`

**Execution sequence:**
1. Sets `hub` to `graph.nodes[0] ?? { id: graph.stateType ?? "State", label: graph.stateType ?? "Stat…`.
2. Stores as `fieldsCount`: Calls `Math.min(graph.stateFields.length, 6)`.
3. Sets `hubW` to `opts.compact ? 196 : 220`.
4. Stores as `hubH`: Calls `Math.max(82, 46 + fieldsCount * 16)`.
5. Sets `cardW` to `opts.compact ? 164 : 186`.
6. Sets `cardH` to `34`.
7. Sets `gapY` to `14`.
8. Sets `edgesList` to `graph.edges`.
9. Stores as `leftCount`: Calls `Math.ceil(edgesList.length / 2)`.
10. Sets `rightCount` to `edgesList.length - leftCount`.
11. Stores as `maxCol`: Calls `Math.max(1, leftCount, rightCount + (opts.draftEdge ? 1 : 0))`.
12. Sets `colHeight` to `maxCol * cardH + Math.max(0, maxCol - 1) * gapY`.
13. Stores as `height`: Calls `Math.max(260, Math.max(hubH, colHeight) + 96)`.
14. Sets `width` to `opts.compact ? 640 : 760`.
15. Stores as `hubX`: Calls `Math.round((width - hubW) / 2)`.
16. Stores as `hubY`: Calls `Math.round((height - hubH) / 2)`.
17. Sets `hubBox` to `{ node: hub, x: hubX, y: hubY, w: hubW, h: hubH }`.
18. Sets `positionedEdges` to `[]`.
19. Sets `placeColumn` to `(items: GraphEdge[], side: "left" | "right") => { const startY = Math.round((height…`.
20. Calls `placeColumn(edgesList.slice(0, leftCount), "left")`.
21. Calls `placeColumn(edgesList.slice(leftCount), "right")`.
22. **If** `opts.draftEdge`:
   1. Sets `label` to ``+ ${opts.draftEdge.name || "transition"} · draft``.
   2. Stores as `pw`: Calls `Math.max(130, pillWidth(label))`.
   3. Stores as `cx`: Calls `Math.round(width / 2)`.
   4. Stores as `cy`: Calls `Math.min(height - 26, hubY + hubH + 46)`.
   5. Calls `positionedEdges.push({ id: "__draft__", edgeIds: [], tone: "draft", dashed: true, path:…`.
23. Returns `{ width, height, nodes: [hubBox], edges: positionedEdges, initialMarker: { cx: hubX - 24,…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L456-L516`, status: explained)</summary>

- Raw return type: `GraphLayout`
- Source span: `packages/studio/src/page/StateGraph.tsx:456-516` (offsets `17167..20213`, hash `9bbb85f9bcd7`)

</details>

### `layoutGraph` (function)

- **Inputs:** `graph: SpecModelGraph`, `opts: { showGuards: boolean; showInvariants: boolean;…`
- **Contract (declared/inferred):** Returns `GraphLayout`

**Execution sequence:**
1. **If** `graph.projectionKind === "topology"`:
   1. Returns result of: Calls `layoutTopology(graph, opts)`.
2. Sets `nodes` to `graph.projectionKind === "projected" ? layoutProjectedNodes(graph, opts.compact) : …`.
3. Stores as `edges`: Calls `buildRoutedEdges(graph, nodes, opts)`.
4. Sets `allXs` to `[ ...nodes.flatMap((n) => [n.x, n.x + n.w]), ...edges.flatMap((e) => e.pills.flatMa…`.
5. Sets `allYs` to `[ ...nodes.flatMap((n) => [n.y, n.y + n.h]), ...edges.flatMap((e) => e.pills.flatMa…`.
6. Sets `minX` to `allXs.length ? Math.min(...allXs) : 0`.
7. Sets `minY` to `allYs.length ? Math.min(...allYs) : 0`.
8. Sets `shiftX` to `minX < 36 ? Math.round(36 - minX) : 0`.
9. Sets `shiftY` to `minY < 28 ? Math.round(28 - minY) : 0`.
10. Sets `shiftedNodes` to `shiftX || shiftY ? nodes.map((n) => ({ ...n, x: n.x + shiftX, y: n.y + shiftY })) :…`.
11. Sets `shiftedEdges` to `shiftX || shiftY ? edges.map((edge) => ({ ...edge, path: translateSvgPath(edge.path…`.
12. Stores as `maxX`: Calls `Math.max( opts.compact ? 560 : 760, ...shiftedNodes.map((n) => n.x + n.w + 40), ...shif…`.
13. Stores as `maxY`: Calls `Math.max( opts.compact ? 360 : 440, ...shiftedNodes.map((n) => n.y + n.h + 40), ...shif…`.
14. Sets `initNode` to `shiftedNodes.find((n) => n.node.initial) ?? shiftedNodes[0]`.
15. Sets `initialMarker` to `initNode ? { cx: Math.max(12, initNode.x - 28), cy: Math.round(initNode.y + initNod…`.
16. Returns `{ width: Math.round(maxX), height: Math.round(maxY), nodes: shiftedNodes, edges: shiftedE…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L518-L573`, status: explained)</summary>

- Raw return type: `GraphLayout`
- Source span: `packages/studio/src/page/StateGraph.tsx:518-573` (offsets `20215..22485`, hash `2f1332e29ded`)

</details>

### `StateGraphCanvas` (exported function)

- **Author intent (jsdoc):** Deterministic interactive SVG state machine diagram reusable in StateGraph and SplitView.
- **Inputs:** `{ graph, activeNode, selectedNo…: StateGraphCanvasProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `uid`: Calls `useId().replace(/:/g, "")`.
2. Sets `showGuards` to `showOverlays?.guards ?? true`.
3. Sets `showInvariants` to `showOverlays?.invariants ?? true`.
4. Sets `showLiveness` to `showOverlays?.liveness ?? true`.
5. Stores as `layout`: Calls `useMemo( () => graph.nodes.length ? layoutGraph(graph, { showGuards, showInvariants, sh…`.
6. Stores as `edgeById`: Calls `useMemo(() => new Map(graph.edges.map((e) => [e.id, e])), [graph.edges])`.
7. **If** `!layout`:
   1. Returns `<EmptyState title="No state nodes in this spec" className="py-12" />`.
8. Sets `isHighlightedEdgeId` to `(edgeId: string): boolean => { if (edgeId === selectedEdge) return true; const raw …`.
9. Sets `markerFor` to `(tone: PositionedEdge["tone"]) => tone === "selected" || tone === "draft" ? `url(#$…`.
10. Sets `edgeStroke` to `(tone: PositionedEdge["tone"]) => tone === "selected" || tone === "draft" ? "stroke…`.
11. Sets `pillRectClass` to `(tone: EdgePill["tone"]) => tone === "selected" || tone === "draft" ? "fill-accent …`.
12. Sets `pillTextClass` to `(tone: EdgePill["tone"]) => tone === "selected" || tone === "draft" ? "fill-primary…`.
13. Returns `<svg viewBox={`0 0 ${layout.width} ${layout.height}`} role="group" aria-label={`${graph.s…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L576-L786`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:576-786` (offsets `22584..31915`, hash `99c17ff0924a`)

</details>

### `primitiveToString` (function)

- **Author intent (comment):** --- Live guard & state formatting helpers ----------------------------------------------------------------------
- **Inputs:** `v: unknown`, `fallback: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `typeof v === "string" || typeof v === "number" || typeof v === "boolean" ? String(v) : fa…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L790-L792`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/StateGraph.tsx:790-792` (offsets `32034..32208`, hash `ebe8a83b172f`)

</details>

### `formatStateCompact` (function)

- **Inputs:** `state: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!state || typeof state !== "object" || Array.isArray(state)`:
   1. Returns `JSON.stringify(state) ?? ""`.
2. Stores as `entries`: Calls `Object.entries(state as Record<string, unknown>)`.
3. Returns ``{ ${entries.map(([k, v]) => `${k}: ${formatStateValue(v, true)}`).join(", ")} }``.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L794-L798`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/StateGraph.tsx:794-798` (offsets `32210..32528`, hash `ad77c2b52343`)

</details>

### `evaluateGuardClause` (function)

- **Inputs:** `clause: string`, `state: unknown`, `sender: string | undefined`, `overallAllowed: boolean | undefined`
- **Contract (declared/inferred):** Returns `{ status: "ok" | "bad" | "unknown"; label: string; }`

**Execution sequence:**
1. Sets `rec` to `state && typeof state === "object" && !Array.isArray(state) ? (state as Record<stri…`.
2. Stores as `byEq`: Calls `/^by\s*==\s*([A-Z]\w*)$/.exec(clause)`.
3. **If** `byEq`:
   1. **If** `!sender`:
      1. Returns `{ status: "ok", label: `✓ ${byEq[1]}` }`.
   2. Returns `sender === byEq[1] ? { status: "ok", label: "✓" } : { status: "bad", label: `✗ (${sender}…`.
4. **If** `rec`:
   1. Stores as `eq`: Calls `/^\w+\.([A-Za-z_]\w*)\s*==\s*([A-Za-z0-9_"-]+)$/.exec(clause)`.
   2. **If** `eq && eq[1] in rec`:
      1. Stores as `actual`: Calls `String(rec[eq[1]])`.
      2. Stores as `expected`: Calls `eq[2].replace(/^"|"$/g, "")`.
      3. Returns `actual === expected ? { status: "ok", label: "✓" } : { status: "bad", label: `✗ (${actual…`.
   3. Stores as `neq`: Calls `/^\w+\.([A-Za-z_]\w*)\s*!=\s*([A-Za-z0-9_"-]+)$/.exec(clause)`.
   4. **If** `neq && neq[1] in rec`:
      1. Stores as `actual`: Calls `String(rec[neq[1]])`.
      2. Stores as `expected`: Calls `neq[2].replace(/^"|"$/g, "")`.
      3. Returns `actual !== expected ? { status: "ok", label: "✓" } : { status: "bad", label: `✗ (${actual…`.
   5. Stores as `cmp`: Calls `/^\w+\.([A-Za-z_]\w*)\s*(>|>=|<|<=)\s*(-?\d+)$/.exec(clause)`.
   6. **If** `cmp && typeof rec[cmp[1]] === "number"`:
      1. Sets `val` to `rec[cmp[1]]`.
      2. Stores as `rhs`: Calls `Number(cmp[3])`.
      3. Sets `ok` to `cmp[2] === ">" ? val > rhs : cmp[2] === ">=" ? val >= rhs : cmp[2] === "<" ? val < …`.
      4. Returns `ok ? { status: "ok", label: `✓ (${val})` } : { status: "bad", label: `✗ (${val})` }`.
   7. Stores as `negBool`: Calls `/^not\s*\(\s*\w+\.([A-Za-z_]\w*)\s*\)$/.exec(clause)`.
   8. **If** `negBool && typeof rec[negBool[1]] === "boolean"`:
      1. Sets `ok` to `!rec[negBool[1]]`.
      2. Returns `ok ? { status: "ok", label: "✓" } : { status: "bad", label: "✗ (true)" }`.
   9. Stores as `posBool`: Calls `/^\w+\.([A-Za-z_]\w*)$/.exec(clause)`.
   10. **If** `posBool && typeof rec[posBool[1]] === "boolean"`:
      1. Stores as `ok`: Calls `Boolean(rec[posBool[1]])`.
      2. Returns `ok ? { status: "ok", label: "✓" } : { status: "bad", label: "✗ (false)" }`.
5. **If** `overallAllowed === true`:
   1. Returns `{ status: "ok", label: "✓" }`.
6. **If** `overallAllowed === false`:
   1. Returns `{ status: "unknown", label: "·" }`.
7. Returns `{ status: "unknown", label: "" }`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L800-L846`, status: explained)</summary>

- Raw return type: `{ status: "ok" | "bad" | "unknown"; label: string; }`
- Source span: `packages/studio/src/page/StateGraph.tsx:800-846` (offsets `32530..34869`, hash `03f5bbd551f0`)

</details>

### `ruleProseFor` (function)

- **Inputs:** `spec: Working`, `key: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Loops (for-of)** over `const story of spec.outline.stories`:
   1. **Loops (for-of)** over `const rule of story.rules`:
      1. **If** `ruleKey(story.title, rule.title) === key`:
         1. Returns result of: Calls `itemsOf(rule.body).filter((i) => !i.quint).map((i) => i.text).join("\n\n")`.
2. Returns `""`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L848-L857`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/StateGraph.tsx:848-857` (offsets `34871..35192`, hash `1b433c4b214a`)

</details>

### `uniqueRuleHeading` (function)

- **Inputs:** `spec: Working`, `base: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `existing` to `new Set(spec.outline.stories.flatMap((s) => s.rules.map((r) => r.title.trim())))`.
2. **If** `!existing.has(base)`:
   1. Returns `base`.
3. **Loops (for)** over `let i = 2; i < 100; i++`:
   1. Sets `candidate` to ``${base} (${i})``.
   2. **If** `!existing.has(candidate)`:
      1. Returns `candidate`.
4. Returns ``${base} (${Date.now()})``.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L859-L867`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/StateGraph.tsx:859-867` (offsets `35194..35568`, hash `a43994d9e318`)

</details>

### `InspectorSection` (function)

- **Author intent (comment):** --- Inspector Sub-Panels ---------------------------------------------------------------------------------------
- **Inputs:** `{ label, count, defaultOpen = t…: { label: ReactNode; count?: number; defaultOpen…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<CollapsibleSection label={label} meta={count} defaultOpen={defaultOpen}>{children}</Coll…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L871-L873`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:871-873` (offsets `35687..35957`, hash `4bcf9fffb225`)

</details>

### `RuleLinkList` (function)

- **Inputs:** `{ file, items, glyph, tone = "t…: { file: string; items: { name: string; ruleKey:…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<> {items.map((item) => ( <button key={item.name} type="button" onClick={() => reveal(fil…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L875-L903`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:875-903` (offsets `35959..36716`, hash `dd7246e34654`)

</details>

### `EdgeLinkList` (function)

- **Inputs:** `{ edges, onSelectEdge, describe…: { edges: GraphEdge[]; onSelectEdge: (edgeId: st…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!edges.length`:
   1. Returns `empty ? <div className="text-xs text-muted-foreground">{empty}</div> : null`.
2. Returns `<div className="flex flex-col gap-1"> {edges.map((e) => ( <button key={e.id} type="button…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L905-L932`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:905-932` (offsets `36718..37593`, hash `c667197c2d5b`)

</details>

### `ComposerField` (function)

- **Inputs:** `{ id, label, value, onChange, m…: { id: string; label: ReactNode; value: string; …`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className="flex flex-col gap-1"> <Label htmlFor={id} className="text-xs text-muted-f…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L934-L956`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:934-956` (offsets `37595..38127`, hash `2d82e440f240`)

</details>

### `ComposerShell` (function)

- **Inputs:** `{ title, file, diffPreview, can…: { title: string; file: string; diffPreview: str…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className="flex flex-col gap-3"> <div className="flex items-center justify-between g…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L958-L995`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:958-995` (offsets `38129..39380`, hash `58c92037aa52`)

</details>

### `EdgeInspector` (function)

- **Inputs:** `{ spec, graph, edge, sim }: { spec: Working; graph: SpecModelGraph; edge: G…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `fromLabel` to `graph.nodes.find((n) => n.id === edge.from)?.label ?? edge.from`.
2. Sets `toLabel` to `graph.nodes.find((n) => n.id === edge.to)?.label ?? edge.to`.
3. Stores as `prose`: Calls `ruleProseFor(spec, edge.ruleKey)`.
4. Sets `simEv` to `sim.kind === "ready" ? sim.data.enabledEvents?.find((e) => e.name === edge.name) : …`.
5. Sets `clauses` to `edge.guardExpr ? [...new Set(edge.guardExpr.split(/\s+and\s+/).map((c) => c.trim())…`.
6. Sets `preservedCount` to `graph.globalInvariants.length + graph.stepRules.length`.
7. Returns `<div className="flex flex-col gap-4"> <div className="flex flex-col gap-1 border-b border…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L997-L1095`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:997-1095` (offsets `39382..44103`, hash `d1264e39152e`)

</details>

### `NodeInspector` (function)

- **Inputs:** `{ spec, graph, node, activeNode…: { spec: Working; graph: SpecModelGraph; node: G…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `outgoing`: Calls `graph.edges.filter((e) => e.from === node.id)`.
2. Stores as `incoming`: Calls `graph.edges.filter((e) => e.to === node.id && e.from !== node.id)`.
3. Stores as `stateParam`: Calls `(graph.stateType ?? "s")[0].toLowerCase()`.
4. Sets `stateType` to `graph.stateType ?? "State"`.
5. Sets `defaultStory` to `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title ?? spec.outli…`.
6. Sets `stateCond` to `graph.statusField ? `${stateParam}.${graph.statusField} == ${node.id}` : node.predi…`.
7. Sets `scaffoldInvariant` to `() => { const clean = node.id.replace(/[^A-Za-z0-9]/g, ""); const heading = uniqueR…`.
8. Sets `scaffoldGoal` to `() => { const clean = node.id.replace(/[^A-Za-z0-9]/g, ""); const heading = uniqueR…`.
9. Returns `<div className="flex flex-col gap-4"> <div className="flex flex-col gap-1 border-b border…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L1097-L1200`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:1097-1200` (offsets `44105..48509`, hash `accdd519a072`)

</details>

### `TransitionComposer` (function)

- **Inputs:** `{ spec, graph, initialFrom, ini…: { spec: Working; graph: SpecModelGraph; initial…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `defaultStory` to `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title ?? spec.outli…`.
2. Stores as `[name, setName]`: Calls `useState("transition")`.
3. Stores as `[sender, setSender]`: Calls `useState(graph.roles[graph.roles.length - 1] ?? "")`.
4. Stores as `[from, setFrom]`: Calls `useState(initialFrom)`.
5. Stores as `[to, setTo]`: Calls `useState(initialTo)`.
6. Stores as `[story, setStory]`: Calls `useState(defaultStory)`.
7. Stores as `[headingOverride, setHeadingOverride]`: Calls `useState<string | null>(null)`.
8. Stores as `[guardOverride, setGuardOverride]`: Calls `useState<string | null>(null)`.
9. Stores as `[updateOverride, setUpdateOverride]`: Calls `useState<string | null>(null)`.
10. Sets `stateType` to `graph.stateType ?? "State"`.
11. Stores as `stateParam`: Calls `stateType[0].toLowerCase()`.
12. Sets `cleanName` to `name.trim().replace(/[^A-Za-z0-9_]/g, "") || "transition"`.
13. Stores as `capName`: Calls `cap(cleanName)`.
14. Sets `hasRoles` to `graph.roles.length > 0`.
15. Sets `senderParam` to `hasRoles ? `, by: ${graph.roleType ?? "Role"}` : ""`.
16. Sets `defaultHeading` to `sender ? `${sender} can ${cleanName} from ${from} to ${to}` : `${capName} moves fro…`.
17. Sets `defaultGuard` to `[ ...(hasRoles && sender.trim() ? [`by == ${sender.trim()}`] : []), ...(graph.statu…`.
18. Sets `defaultUpdate` to `graph.statusField && to.trim() ? `{ ...${stateParam}, ${graph.statusField}: ${to.tr…`.
19. Sets `heading` to `headingOverride ?? defaultHeading`.
20. Sets `guardExpr` to `guardOverride ?? defaultGuard`.
21. Sets `updateExpr` to `updateOverride ?? defaultUpdate`.
22. Stores as `quint`: Calls `[ `pure def can${capName}(${stateParam}: ${stateType}${senderParam}): bool =`, ` ${guar…`.
23. Stores as `diffPreview`: Calls `[ `+ ### ${heading}`, "+", "+ ```quint", ...quint.split("\n").map((l) => `+ ${l}`), "+ …`.
24. Sets `updateDraft` to `(next: DraftEdge) => onDraftChange(next)`.
25. Stores as `storyTitles`: Calls `spec.outline.stories.map((s) => s.title.trim()).filter(Boolean)`.
26. Stores as `nodeIds`: Calls `graph.nodes.map((n) => n.id)`.
27. Sets `handleApply` to `() => { if (!heading.trim() || !cleanName) return; const ok = addRuleFromGraph(spec…`.
28. Returns `<ComposerShell title="New Transition" file={spec.file} diffPreview={diffPreview} canApply…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L1202-L1365`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:1202-1365` (offsets `48511..54971`, hash `2a7975149c98`)

</details>

### `StateComposer` (function)

- **Inputs:** `{ spec, graph, onClose }: { spec: Working; graph: SpecModelGraph; onClose…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `defaultStory` to `spec.outline.stories.find((s) => s.title.startsWith("Story:"))?.title ?? spec.outli…`.
2. Stores as `[stateName, setStateName]`: Calls `useState("NewState")`.
3. Stores as `[story, setStory]`: Calls `useState(defaultStory)`.
4. Stores as `[headingOverride, setHeadingOverride]`: Calls `useState<string | null>(null)`.
5. Stores as `[invOverride, setInvOverride]`: Calls `useState<string | null>(null)`.
6. Stores as `cleanState`: Calls `cap(stateName.trim().replace(/[^A-Za-z0-9_]/g, "") || "NewState")`.
7. Sets `stateType` to `graph.stateType ?? "State"`.
8. Stores as `stateParam`: Calls `stateType[0].toLowerCase()`.
9. Sets `field` to `graph.statusField ?? "status"`.
10. Sets `heading` to `headingOverride ?? `A ${stateType.toLowerCase()} can be ${cleanState.toLowerCase()}``.
11. Sets `invExpr` to `invOverride ?? `${stateParam}.${field} == ${cleanState}``.
12. Sets `quint` to ``pure def sometimes${cleanState}(${stateParam}: ${stateType}): bool =\n ${invExpr}``.
13. Stores as `diffPreview`: Calls `[`+ ### ${heading}`, "+", "+ ```quint", ...quint.split("\n").map((l) => `+ ${l}`), "+ `…`.
14. Sets `handleApply` to `() => { if (!heading.trim()) return; const prose = `Introduces the \`${cleanState}\…`.
15. Returns `<ComposerShell title="New State" file={spec.file} diffPreview={diffPreview} canApply={Boo…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L1367-L1405`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:1367-1405` (offsets `54973..57039`, hash `d317c54c0373`)

</details>

### `OverviewInspector` (function)

- **Inputs:** `{ spec, graph, onSelectNode, on…: { spec: Working; graph: SpecModelGraph; onSelec…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className="flex flex-col gap-4"> <div className="border-b border-border pb-3"> <h2 c…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L1407-L1473`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:1407-1473` (offsets `57041..59495`, hash `621f94b5b9f0`)

</details>

### `SimulatorDock` (function)

- **Author intent (comment):** --- Live Simulator Dock ----------------------------------------------------------------------------------------
- **Inputs:** `{ graph, sim, stepping, paramDr…: { graph: SpecModelGraph; sim: SimState; steppin…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `edgeByName`: Calls `useMemo(() => new Map(graph.edges.map((e) => [e.name, e])), [graph.edges])`.
2. **If** `sim.kind === "loading"`:
   1. Returns `<div className="flex items-center justify-between border-t border-border bg-card px-4 py-…`.
3. **If** `sim.kind === "unavailable"`:
   1. Returns `<div className="flex items-center justify-between border-t border-border bg-card px-4 py-…`.
4. Sets `{ data, stepCount }` to `sim`.
5. Stores as `enabled`: Calls `(data.enabledEvents ?? []).filter((e) => e.allowed)`.
6. Returns `<div className="flex flex-col gap-2 border-t border-border bg-card px-4 py-2.5"> <div cla…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L1477-L1568`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:1477-1568` (offsets `59614..63295`, hash `02f2c25cc77e`)

</details>

### `defaultInspectorFor` (function)

- **Author intent (comment):** --- Main StateGraph Workspace ----------------------------------------------------------------------------------
- **Inputs:** `graph: SpecModelGraph | undefined`, `focusNode?: string`, `focusEdge?: string`
- **Contract (declared/inferred):** Returns `InspectorMode`

**Execution sequence:**
1. **If** `!graph`:
   1. Returns `{ kind: "overview" }`.
2. **If** `focusEdge`:
   1. Stores as `match`: Calls `graph.edges.find((e) => e.id === focusEdge || e.name === focusEdge)`.
   2. **If** `match`:
      1. Returns `{ kind: "edge", edgeId: match.id }`.
3. **If** `focusNode`:
   1. Stores as `match`: Calls `graph.nodes.find((n) => n.id === focusNode)`.
   2. **If** `match`:
      1. Returns `{ kind: "node", nodeId: match.id }`.
4. Sets `preferred` to `graph.edges.find((e) => !e.selfLoop) ?? graph.edges[0]`.
5. **If** `preferred`:
   1. Returns `{ kind: "edge", edgeId: preferred.id }`.
6. **If** `graph.nodes[0]`:
   1. Returns `{ kind: "node", nodeId: graph.nodes[0].id }`.
7. Returns `{ kind: "overview" }`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L1572-L1586`, status: explained)</summary>

- Raw return type: `InspectorMode`
- Source span: `packages/studio/src/page/StateGraph.tsx:1572-1586` (offsets `63414..64136`, hash `b9dcf7943d0f`)

</details>

### `StateGraph` (exported function)

- **Author intent (jsdoc):** Interactive state machine view: toolbar, SVG canvas, live simulator dock, and contextual inspector/composer.
- **Inputs:** `{ spec, graph }: { spec: Working; graph: SpecModelGraph | undefi…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[overlays, setOverlays]`: Calls `useState({ guards: true, invariants: true, liveness: true })`.
2. Stores as `[inspectorOpen, setInspectorOpen]`: Calls `useState(true)`.
3. Sets `focusKey` to ``${spec.file}|${S.focusNode ?? ""}|${S.focusEdge ?? ""}``.
4. Stores as `[savedInspector, setSavedInspector]`: Calls `useState<{ forKey: string; mode: InspectorMode } | undefined>(undefined)`.
5. Stores as `[draftEdge, setDraftEdge]`: Calls `useState<DraftEdge | undefined>(undefined)`.
6. Stores as `[paramDrafts, setParamDrafts]`: Calls `useState<Record<string, string>>({})`.
7. Sets `moduleName` to `graph?.module ?? S.snap?.specs.find((s) => s.file === spec.file)?.module`.
8. Sets `isLibrary` to `!graph || graph.projectionKind === "library"`.
9. Stores as `{ sim: simData, loading: simLoading, bu…`: Calls `useModelSim(moduleName, !isLibrary)`.
10. Sets `inspector` to `savedInspector?.forKey === focusKey ? savedInspector.mode : defaultInspectorFor(gra…`.
11. Sets `setInspector` to `(mode: InspectorMode) => { setSavedInspector({ forKey: focusKey, mode }); if (mode.…`.
12. **If** `!graph || graph.projectionKind === "library"`:
   1. Returns `<div className="flex h-full min-h-0 flex-1 items-center justify-center p-8"> <EmptyState …`.
13. Sets `sim` to `!moduleName ? { kind: "unavailable" } : simLoading ? { kind: "loading" } : simData?…`.
14. Sets `activeNode` to `sim.kind === "ready" ? sim.data.activeNode : graph.nodes.find((n) => n.initial)?.id`.
15. Sets `selectedEdgeId` to `inspector.kind === "edge" ? inspector.edgeId : undefined`.
16. Sets `selectedNodeId` to `inspector.kind === "node" ? inspector.nodeId : undefined`.
17. Sets `uniqueTransitionCount` to `new Set(graph.edges.map((e) => e.name)).size`.
18. Sets `openTransitionComposer` to `(from?: string) => { const startFrom = from ?? activeNode ?? graph.nodes[0]?.id ?? …`.
19. Sets `handleStep` to `(ev: NonNullable<SimResult["enabledEvents"]>[number]) => { if (!moduleName || sim.k…`.
20. Sets `handleReset` to `() => { if (!moduleName) return; setParamDrafts({}); void reset(); }`.
21. Sets `selectedEdgeObj` to `selectedEdgeId ? graph.edges.find((e) => e.id === selectedEdgeId) : undefined`.
22. Sets `selectedNodeObj` to `selectedNodeId ? graph.nodes.find((n) => n.id === selectedNodeId) : undefined`.
23. Returns `<div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden lg:flex-row"> <div cl…`.

<details>
<summary>Details & Provenance (`StateGraph.tsx:L1589-L1785`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/StateGraph.tsx:1589-1785` (offsets `64254..73978`, hash `023520661816`)

</details>
