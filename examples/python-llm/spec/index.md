# NanoLoom Micro-LLM

NanoLoom is a formally specified, Dafny-verified pure-Python micro-LLM with real
BPE tokenization, real causal transformer training and streaming inference, a
FastAPI SSE web console, and a Textual TUI.

- [Tokenizer](./tokenizer.md) defines vocabulary, special-token, context-length,
  and sampling parameter bounds.
- [Model](./model.md) defines the micro-transformer training lifecycle,
  monotonic step and loss bounds, checkpoint integrity, role-based admission,
  telemetry key secrecy, and HTTP API endpoints.
- [Chat](./chat.md) defines the multi-turn chat session state machine, token
  generation budget, KV-cache length cap, and bounded conversation history.
