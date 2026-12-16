# scripted.vibe

*Source: [examples/assistant/src/scripted.vibe](../../../../examples/assistant/src/scripted.vibe) · VibeLang · rev `6e4c8e2df705`*

## Data Shapes & Contracts

### `Scene` *(Data Shape)* · [scripted.vibe:17–22](../../../../examples/assistant/src/scripted.vibe#L17-L22)

What the world shows and answers, which a script may change between turns, and what was done to it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **page** | `T.Page` | required |
| **bills** | list of number | required |
| **done** | list of `T.Effect` | required, read-only |
| **receipts** | set of number | required, read-only |

## Behavior

### `scriptedModel(answers)`

Says each of `answers` once, in order, then stops answering.

*Takes `answers` (list of any value).*

Sets the left to `[...answers]`, then delegates to `Layer.succeed(Model, { choose() { return $gen(function* () { if (left.length === 0) ret…`.

*Source: [scripted.vibe:6–14](../../../../examples/assistant/src/scripted.vibe#L6-L14)*

### `scriptedWorld(scene)`

*Takes `scene` (`Scene`).*

Delegates to `Layer.succeed(World, { page: () => sync(() => scene.page), bill() { return $gen(functio…`.

*Source: [scripted.vibe:24–40](../../../../examples/assistant/src/scripted.vibe#L24-L40)*
