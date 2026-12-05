# spec/tokenizer.md, "Story: Validate vocabulary and sampling parameters"
from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
from typing import Any, Final

from gen import tokenizer as tok_spec

PAD_ID: Final[int] = 0
BOS_ID: Final[int] = 1
EOS_ID: Final[int] = 2
USER_ID: Final[int] = 3
ASSISTANT_ID: Final[int] = 4
UNK_ID: Final[int] = 5

SPECIAL_TOKENS: Final[tuple[str, ...]] = (
    "<pad>",
    "<bos>",
    "<eos>",
    "<user>",
    "<assistant>",
    "<unk>",
)


@dataclass(frozen=True, slots=True)
class BPETokenizer:
    """Deterministic subword BPE tokenizer bounded by spec/tokenizer.md."""

    vocab: tuple[str, ...]
    merges: tuple[tuple[int, int, int], ...]

    def __post_init__(self) -> None:
        if not tok_spec.validVocab(len(self.vocab)):
            raise ValueError(f"vocab size {len(self.vocab)} outside spec bounds")
        if not tok_spec.validMergeCount(len(self.vocab), len(self.merges)):
            raise ValueError(f"merge count {len(self.merges)} violates spec/tokenizer.md")
        if self.vocab[: len(SPECIAL_TOKENS)] != SPECIAL_TOKENS:
            raise ValueError("reserved special tokens 0..5 must match spec")

    @property
    def vocab_size(self) -> int:
        return len(self.vocab)

    @property
    def token_to_id(self) -> dict[str, int]:
        return {tok: idx for idx, tok in enumerate(self.vocab)}

    @classmethod
    def train(cls, texts: Sequence[str], target_vocab_size: int = 64) -> BPETokenizer:
        """Train a deterministic BPE tokenizer up to target_vocab_size."""
        if not tok_spec.validVocab(target_vocab_size):
            raise ValueError(
                f"target_vocab_size {target_vocab_size} outside [{tok_spec.MIN_VOCAB}, {tok_spec.MAX_VOCAB}]"
            )

        base_chars = sorted({ch for text in texts for ch in text.lower()})
        max_base = target_vocab_size - len(SPECIAL_TOKENS)
        vocab: list[str] = [*SPECIAL_TOKENS, *base_chars[:max_base]]
        char_to_id: dict[str, int] = {tok: i for i, tok in enumerate(vocab) if i >= len(SPECIAL_TOKENS)}

        sequences: list[list[int]] = [
            [char_to_id.get(ch, UNK_ID) for ch in text.lower()] for text in texts if text
        ]
        merges: list[tuple[int, int, int]] = []

        while len(vocab) < target_vocab_size:
            pair_counts: dict[tuple[int, int], int] = {}
            for seq in sequences:
                for i in range(len(seq) - 1):
                    pair = (seq[i], seq[i + 1])
                    if pair[0] == UNK_ID or pair[1] == UNK_ID:
                        continue
                    pair_counts[pair] = pair_counts.get(pair, 0) + 1
            if not pair_counts:
                break
            best_pair, best_count = min(
                pair_counts.items(),
                key=lambda kv: (-kv[1], kv[0]),
            )
            if best_count < 2:
                break
            new_id = len(vocab)
            vocab.append(vocab[best_pair[0]] + vocab[best_pair[1]])
            merges.append((best_pair[0], best_pair[1], new_id))
            sequences = [_apply_merge(seq, best_pair[0], best_pair[1], new_id) for seq in sequences]

        # Pad remaining slots if corpus was tiny so vocab_size matches target exactly.
        pad_idx = 0
        while len(vocab) < target_vocab_size:
            vocab.append(f"<extra_{pad_idx}>")
            pad_idx += 1

        return cls(vocab=tuple(vocab), merges=tuple(merges))

    def encode(self, text: str, *, add_bos: bool = False, add_eos: bool = False) -> tuple[int, ...]:
        """Deterministically encode text into valid token IDs in [0, vocab_size)."""
        mapping = self.token_to_id
        seq = [mapping.get(ch, UNK_ID) for ch in text.lower()]
        for left, right, merged in self.merges:
            seq = _apply_merge(seq, left, right, merged)
        if add_bos:
            seq = [BOS_ID, *seq]
        if add_eos:
            seq = [*seq, EOS_ID]
        vsize = len(self.vocab)
        for tok in seq:
            if not tok_spec.validToken(tok, vsize):
                raise ValueError(f"encoded token {tok} out of range [0, {vsize})")
        return tuple(seq)

    def decode(self, token_ids: Sequence[int], *, skip_special: bool = True) -> str:
        """Decode valid token IDs back to text."""
        vsize = len(self.vocab)
        pieces: list[str] = []
        for tok in token_ids:
            if not tok_spec.validToken(tok, vsize):
                raise ValueError(f"token {tok} outside [0, {vsize})")
            if skip_special and tok < len(SPECIAL_TOKENS):
                continue
            piece = self.vocab[tok]
            if skip_special and piece.startswith("<extra_"):
                continue
            pieces.append(piece)
        return "".join(pieces)

    def to_dict(self) -> dict[str, Any]:
        return {
            "vocab": list(self.vocab),
            "merges": [list(m) for m in self.merges],
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> BPETokenizer:
        raw_vocab: Any = data.get("vocab")
        raw_merges: Any = data.get("merges")
        if not isinstance(raw_vocab, list) or not isinstance(raw_merges, list):
            raise ValueError("invalid tokenizer payload")
        vocab_items: list[Any] = list(raw_vocab)  # pyright: ignore[reportUnknownArgumentType]
        merge_items: list[Any] = list(raw_merges)  # pyright: ignore[reportUnknownArgumentType]
        vocab = tuple(str(x) for x in vocab_items)
        merges: list[tuple[int, int, int]] = []
        for item in merge_items:
            if not isinstance(item, list):
                raise ValueError("invalid BPE merge entry")
            triple: list[Any] = list(item)  # pyright: ignore[reportUnknownArgumentType]
            if len(triple) != 3:
                raise ValueError("invalid BPE merge entry")
            merges.append((int(triple[0]), int(triple[1]), int(triple[2])))
        return cls(vocab=vocab, merges=tuple(merges))


def _apply_merge(seq: list[int], left: int, right: int, merged: int) -> list[int]:
    if len(seq) < 2:
        return seq
    out: list[int] = []
    i = 0
    n = len(seq)
    while i < n:
        if i + 1 < n and seq[i] == left and seq[i + 1] == right:
            out.append(merged)
            i += 2
        else:
            out.append(seq[i])
            i += 1
    return out
