# sign-in.auth.vibe

*Source: [examples/order/src/sign-in.auth.vibe](../../../../examples/order/src/sign-in.auth.vibe) · VibeLang · rev `3ca374c0c0d5`*

## Behavior

### `signedIn(by)`

Who a caller of the order book is: the one place this package makes a sender. The program that hosts the book names the caller from how they signed in, a session or a token, and never from what they sent.

*Takes `by` (`By`); returns `Sender<By>`.*

Returns the result of `authenticated(by)`.

*Source: [sign-in.auth.vibe:9](../../../../examples/order/src/sign-in.auth.vibe#L9)*
