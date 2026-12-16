# scripted.vibe

*Source: [examples/assistant/src/scripted.vibe](../../../../examples/assistant/src/scripted.vibe) · VibeLang · rev `6e4c8e2df705`*

## Types & Contracts

- **`Scene`** *(interface)* — What the world shows and answers, which a script may change between turns, and what was done to it. (`page: T.Page`, `bills: number[]`, readonly `done: T.Effect[]`, readonly `receipts: Set<number>`) · [scripted.vibe:17–22](../../../../examples/assistant/src/scripted.vibe#L17-L22)

## Behavior

### `scriptedModel(answers)`

Says each of `answers` once, in order, then stops answering.

*Takes `answers` (`ReadonlyArray<unknown>`).*

Sets `left` to `[...answers]`, then returns the result of `Layer.succeed(Model, { choose() { return $gen(function* () { if (left.length === 0) ret…`.

*Source: [scripted.vibe:6–14](../../../../examples/assistant/src/scripted.vibe#L6-L14)*

### `scriptedWorld(scene)`

*Takes `scene` (`Scene`).*

Returns the result of `Layer.succeed(World, { page: () => sync(() => scene.page), bill() { return $gen(functio…`.

*Source: [scripted.vibe:24–40](../../../../examples/assistant/src/scripted.vibe#L24-L40)*
