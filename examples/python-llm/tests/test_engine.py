from __future__ import annotations

import json
from pathlib import Path

import pytest

from mini_llm.checkpoint import load_checkpoint_verified, save_checkpoint_atomic
from mini_llm.checkpoint_id import checkpoint_hash
from mini_llm.corpus import corpus_texts
from mini_llm.tokenizer import BOS_ID, EOS_ID, PAD_ID, SPECIAL_TOKENS, BPETokenizer
from mini_llm.transformer import MicroTransformerLM, TransformerConfig


def test_bpe_tokenizer_roundtrip_and_bounds() -> None:
    # spec/tokenizer.md, "Story: Validate vocabulary and sampling parameters"
    tok = BPETokenizer.train(corpus_texts(), target_vocab_size=64)
    assert tok.vocab_size == 64
    assert tok.vocab[: len(SPECIAL_TOKENS)] == SPECIAL_TOKENS
    assert len(tok.merges) > 0

    sample = "nanoloom is a verified pure python micro llm."
    ids = tok.encode(sample, add_bos=True, add_eos=True)
    assert ids[0] == BOS_ID
    assert ids[-1] == EOS_ID
    assert all(0 <= i < tok.vocab_size for i in ids)
    assert tok.decode(ids) == sample
    assert PAD_ID == 0
    for size in (7, 257):
        with pytest.raises(ValueError, match="target_vocab_size"):
            BPETokenizer.train(corpus_texts(), target_vocab_size=size)
    for token in (-1, tok.vocab_size):
        with pytest.raises(ValueError, match="outside"):
            tok.decode((token,))


def test_micro_transformer_training_reduces_loss() -> None:
    # spec/model.md, "Story: Train the micro-transformer"
    tok = BPETokenizer.train(corpus_texts(), target_vocab_size=64)
    lm = MicroTransformerLM(
        TransformerConfig(vocab_size=64, context_len=32, d_model=20, n_heads=2, d_ff=40, seed=42)
    )
    assert 4_000 <= lm.parameter_count <= 8_000

    seqs = [tok.encode(t, add_bos=True, add_eos=True) for t in corpus_texts()[:4]]
    losses: list[float] = []
    for _ in range(18):
        metrics = lm.train_step(seqs, lr=0.05)
        losses.append(metrics.loss)
        assert 0 <= metrics.loss_bp <= 100_000

    assert losses[-1] < losses[0] * 0.65, f"expected measurable loss drop: {losses[0]:.3f} -> {losses[-1]:.3f}"


def test_checkpoint_atomic_roundtrip_and_tamper_detection(tmp_path: Path) -> None:
    # spec/model.md, "Story: Save and load verified checkpoints"
    assert checkpoint_hash(0) == 1
    assert checkpoint_hash(1_999_999_999) == 2_000_000_000
    assert checkpoint_hash(2_000_000_000) == 1
    assert checkpoint_hash(0xFFFF_FFFF) == 294_967_296
    tok = BPETokenizer.train(corpus_texts(), target_vocab_size=64)
    lm = MicroTransformerLM(TransformerConfig(vocab_size=64, context_len=32, seed=11))
    seqs = [tok.encode(t, add_bos=True, add_eos=True) for t in corpus_texts()[:2]]
    lm.train_step(seqs, lr=0.04)

    saved = save_checkpoint_atomic(tmp_path, 1, tok, lm)
    assert saved.path.exists()
    assert 0 < saved.hash_int <= 2_000_000_000
    assert saved.hash_int == int(saved.sha256[:8], 16) % 2_000_000_000 + 1

    step, sha_hex, hash_int, loaded_tok, payload = load_checkpoint_verified(saved.path)
    assert step == 1
    assert sha_hex == saved.sha256
    assert hash_int == saved.hash_int
    assert loaded_tok == tok

    restored = MicroTransformerLM(TransformerConfig(vocab_size=64, context_len=32, seed=99))
    restored.load_state_dict(payload)
    prompt = tok.encode("u: what is nanoloom a:", add_bos=True)
    assert restored.forward(prompt) == lm.forward(prompt)

    corrupted = json.loads(saved.path.read_text(encoding="utf-8"))
    corrupted["body"]["step"] = 999
    saved.path.write_text(json.dumps(corrupted), encoding="utf-8")
    with pytest.raises(ValueError, match="integrity mismatch"):
        load_checkpoint_verified(saved.path)


def test_deterministic_seeded_generation() -> None:
    # spec/chat.md, "Story: Stream a bounded chat generation"
    tok = BPETokenizer.train(corpus_texts(), target_vocab_size=64)
    lm = MicroTransformerLM(TransformerConfig(vocab_size=64, context_len=32, seed=7))
    prompt = tok.encode("u: hello a:", add_bos=True)

    run_a = list(lm.stream_generate(prompt, max_tokens=12, temp_millis=700, top_k=6, seed=123))
    run_b = list(lm.stream_generate(prompt, max_tokens=12, temp_millis=700, top_k=6, seed=123))
    assert run_a == run_b
    assert 1 <= len(run_a) <= 12
    assert all(0 <= t < tok.vocab_size for t in run_a)
