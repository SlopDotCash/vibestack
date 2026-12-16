# actors.auth.vibe

*Source: [examples/assistant/src/actors.auth.vibe](../../../../examples/assistant/src/actors.auth.vibe) · VibeLang · rev `fd446cade2c0`*

## Behavior

### `sentBy(actor)`

Who an event is from: the one place this package makes a sender. The program knows it from the service the event came through, the person's interface, the model or the outside world, and never from what was said.

*Takes `actor` (`By`); returns `Sender<By>`.*

Returns the result of `authenticated(actor)`.

*Source: [actors.auth.vibe:9](../../../../examples/assistant/src/actors.auth.vibe#L9)*
