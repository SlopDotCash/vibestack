# spec/tokenizer.md, "Story: Validate vocabulary and sampling parameters"
from __future__ import annotations

from typing import Final

# Compact, deterministic micro-corpus for offline training and chat inference.
# Uses a clean ASCII subset so a 64-token BPE vocabulary achieves rich subword merges.
CORPUS_DIALOGUES: Final[tuple[tuple[str, str], ...]] = (
    ("what is nanoloom", "nanoloom is a verified pure python micro llm."),
    ("how does training work", "training runs analytic backprop with adamw."),
    ("what proves safety", "quint and dafny prove every state invariant."),
    ("how are tokens made", "deterministic bpe merges frequent symbol pairs."),
    ("what is a checkpoint", "a checkpoint stores weights with a sha256 hash."),
    ("can chat stream tokens", "chat streams bounded tokens over sse."),
    ("who can train", "only trainer or admin roles can start training."),
    ("who can chat", "chatter or admin roles run inference when ready."),
    ("what protects secrets", "telemetry keys stay sealed until egress."),
    ("how is history kept", "chat keeps at most eight recent turns."),
    ("hello", "hello. ask about training, proofs, or checkpoints."),
    ("hi", "hi. nanoloom is ready to stream tokens."),
    ("help", "train steps, save a checkpoint, then chat with nanoloom."),
    ("status", "model steps rise monotonically while best loss drops."),
    ("why dafny", "dafny proves invariants hold for every reachable state."),
    ("why python", "pure python needs no gpu and runs deterministically."),
)


def corpus_texts() -> tuple[str, ...]:
    """Return formatted training dialogues as plain strings."""
    return tuple(f"u: {prompt} a: {reply}" for prompt, reply in CORPUS_DIALOGUES)
