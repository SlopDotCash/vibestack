# bombadil.ts

*Source: [examples/python-llm/tests/bombadil.ts](../../../../examples/python-llm/tests/bombadil.ts) · TypeScript · rev `3298bca936e1`*

## Behavior

### `controlsRespectModelPhase`

Calls `extract(({ document }) => { const badge = document.querySelector<HTMLElement>("#model-p…` (as `controlsRespectModelPhase`).

*Source: [bombadil.ts:10–25](../../../../examples/python-llm/tests/bombadil.ts#L10-L25)*

### `controlsAlwaysRespectPhase`

Checkpoint save and chat send stay disabled until the model is Ready (and prompt is non-blank).

Calls `always(() => controlsRespectModelPhase.current)` (as `controlsAlwaysRespectPhase`).

*Source: [bombadil.ts:28](../../../../examples/python-llm/tests/bombadil.ts#L28)*
