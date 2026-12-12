# NanoLoom (`examples/python-llm`)

A Python micro-LLM with no GPU, API key or `package.json` requirement.
Dafny proves the model and chat rules in the Quint spec. Replay compares
generated Python with sampled Quint observations.

Checkpoint save and load require a positive integer ID. Dafny proves the
`# @ ensures` contracts in [checkpoint_id.py](src/mini_llm/checkpoint_id.py), and
CrossHair checks the Python function symbolically. For every integer input
the ID is between 1 and 2,000,000,000 inclusive. For SHA-256 prefixes below
2,000,000,000 the ID is the prefix plus one. Different digests can share
an ID, so loading checks the full SHA-256 digest. Tests cover digest
integrity, storage, tokenization, numerical training and the UI.

## Stack

- **Specs & Verification:** Quint (`spec/{index,tokenizer,model,chat}.md`) + direct Dafny proof (`spec/model.proof.dfy`) + Hypothesis properties (`gen/test_properties.py`)
- **Pure-Python Micro-LLM:** Deterministic BPE tokenizer (`src/mini_llm/tokenizer.py`), 1-layer causal Micro-Transformer with analytic backprop & AdamW (`src/mini_llm/transformer.py`), atomic SHA-256 checkpoints (`src/mini_llm/checkpoint.py`)
- **Backend & UI:** FastAPI + Uvicorn + Pydantic v2 (`src/mini_llm/server.py`, binding `gen/model_kinds.py` routes), zero-Node semantic HTML/CSS/SSE web console (`src/mini_llm/web/`), Textual TUI (`src/mini_llm/tui.py`)
- **Capability Security & Emulation:** `actors_auth.py` (sole `Sender` minting), `telemetry_egress.py` (sole `declassifyToTelemetry` sink), loopback telemetry emulator (`emulators/telemetry_emulator.py`, `emulators/manifest.json`)

## Commands

```bash
uv sync --locked --dev
vibestack check
vibestack emulate audit --json
vibestack qa run --json
uv run python -m mini_llm.server --port 8000
uv run python -m mini_llm.tui
```
