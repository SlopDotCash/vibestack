# bombadil.ts

*Source: [examples/rust-game/test/bombadil.ts](../../../../examples/rust-game/test/bombadil.ts) · TypeScript · rev `f5682934c5e6`*

## Behavior

### `hudSnapshot`

Calls `extract(({ document }) => { const phaseEl = document.querySelector<HTMLElement>('[data-…` (as `hudSnapshot`).

*Source: [bombadil.ts:8–21](../../../../examples/rust-game/test/bombadil.ts#L8-L21)*

### `hpWithinBounds`

Displayed HP is always an integer in 0..=10.

Calls `always(() => { const s = hudSnapshot.current; return !s.loaded || (Number.isInteger(s.h…` (as `hpWithinBounds`).

*Source: [bombadil.ts:24–27](../../../../examples/rust-game/test/bombadil.ts#L24-L27)*

### `scoreNeverNegative`

Displayed score is never negative or NaN.

Calls `always(() => { const s = hudSnapshot.current; return !s.loaded || (Number.isSafeInteger…` (as `scoreNeverNegative`).

*Source: [bombadil.ts:30–33](../../../../examples/rust-game/test/bombadil.ts#L30-L33)*

### `controlsDisabledOnTerminal`

Movement controls are disabled once a run reaches Won or Lost.

Calls `always(() => { const s = hudSnapshot.current; return !s.loaded || (s.bound && (s.phase …` (as `controlsDisabledOnTerminal`).

*Source: [bombadil.ts:36–39](../../../../examples/rust-game/test/bombadil.ts#L36-L39)*
