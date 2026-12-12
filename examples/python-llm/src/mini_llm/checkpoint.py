# spec/model.md, "Story: Save and load verified checkpoints"
from __future__ import annotations

from dataclasses import dataclass
import hashlib
import json
import os
from pathlib import Path
import tempfile
from typing import Any

from .checkpoint_id import checkpoint_hash
from .tokenizer import BPETokenizer
from .transformer import MicroTransformerLM


@dataclass(frozen=True, slots=True)
class SavedCheckpoint:
    path: Path
    step: int
    sha256: str
    hash_int: int


def _canonical_digest(body: dict[str, Any]) -> tuple[str, int]:
    raw = json.dumps(body, sort_keys=True, separators=(",", ":")).encode("utf-8")
    hex_digest = hashlib.sha256(raw).hexdigest()
    hash_int = checkpoint_hash(int(hex_digest[:8], 16))
    return hex_digest, hash_int


def save_checkpoint_atomic(
    directory: Path,
    step: int,
    tokenizer: BPETokenizer,
    lm: MicroTransformerLM,
) -> SavedCheckpoint:
    """Atomically write checkpoint JSON (temp file + fsync + os.replace) with SHA-256."""
    directory.mkdir(parents=True, exist_ok=True)
    body: dict[str, Any] = {
        "step": step,
        "tokenizer": tokenizer.to_dict(),
        "model": lm.state_dict(),
    }
    sha256_hex, hash_int = _canonical_digest(body)
    envelope = {
        "sha256": sha256_hex,
        "hash_int": hash_int,
        "body": body,
    }
    target = directory / f"step_{step}.ckpt.json"
    fd, tmp_name = tempfile.mkstemp(dir=str(directory), suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(json.dumps(envelope, sort_keys=True))
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(tmp_name, target)
    except BaseException:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise
    return SavedCheckpoint(path=target, step=step, sha256=sha256_hex, hash_int=hash_int)


def load_checkpoint_verified(
    path: Path,
) -> tuple[int, str, int, BPETokenizer, dict[str, Any]]:
    """Read and SHA-256 verify a saved checkpoint before restoring weights."""
    raw: Any = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(raw, dict):
        raise ValueError("checkpoint file must contain a JSON object")
    envelope: dict[str, Any] = {str(k): v for k, v in raw.items()}  # pyright: ignore[reportUnknownVariableType,reportUnknownArgumentType] -- raw JSON envelope
    expected_sha = envelope.get("sha256")
    raw_body = envelope.get("body")
    if not isinstance(expected_sha, str) or not isinstance(raw_body, dict):
        raise ValueError("checkpoint missing sha256 or body")
    body: dict[str, Any] = {str(k): v for k, v in raw_body.items()}  # pyright: ignore[reportUnknownVariableType,reportUnknownArgumentType] -- raw JSON body
    actual_sha, hash_int = _canonical_digest(body)
    if actual_sha != expected_sha:
        raise ValueError(f"checkpoint integrity mismatch: expected {expected_sha}, got {actual_sha}")
    step = int(body["step"])
    raw_tok = body.get("tokenizer")
    if not isinstance(raw_tok, dict):
        raise ValueError("checkpoint missing tokenizer")
    tok_dict: dict[str, Any] = {str(k): v for k, v in raw_tok.items()}  # pyright: ignore[reportUnknownVariableType,reportUnknownArgumentType] -- raw JSON tokenizer
    tokenizer = BPETokenizer.from_dict(tok_dict)
    raw_model = body.get("model")
    if not isinstance(raw_model, dict):
        raise ValueError("checkpoint missing model weights")
    model_payload: dict[str, Any] = {str(k): v for k, v in raw_model.items()}  # pyright: ignore[reportUnknownVariableType,reportUnknownArgumentType] -- raw JSON weights
    return step, actual_sha, hash_int, tokenizer, model_payload
