# Tokenizer

Deterministic byte-pair encoding (BPE) vocabulary, special token reservations,
and sampling parameter bounds shared by the micro-transformer and chat session.

## Domain

### Vocabulary, context, and sampling bounds

Special tokens occupy IDs `0..5` (`<pad>`, `<bos>`, `<eos>`, `<user>`,
`<assistant>`, `<unk>`). Vocabulary sizes stay within `[8, 256]`, context
windows within `[8, 64]`, generation budgets within `[1, 32]`, and sampling
temperatures in millidegrees within `[100, 2000]`.

```quint
pure val SPECIAL_TOKENS = 6
pure val MIN_VOCAB = 8
pure val MAX_VOCAB = 256
pure val MIN_CONTEXT = 8
pure val MAX_CONTEXT = 64
pure val MAX_GEN_TOKENS = 32
pure val MIN_TEMP_MILLIS = 100
pure val MAX_TEMP_MILLIS = 2000
```

## Story: Validate vocabulary and sampling parameters

> As a developer running the micro-LLM, I want vocabulary sizes, merge tables,
> token IDs, and sampling settings checked against strict bounds so encoding,
> decoding, and generation never read out of range.

### Vocabulary size stays within the allowed range

```quint
pure def validVocab(v: int): bool = MIN_VOCAB <= v and v <= MAX_VOCAB
```

### Context window stays within the allowed range

```quint
pure def validContext(c: int): bool = MIN_CONTEXT <= c and c <= MAX_CONTEXT
```

### Sampling temperature in millidegrees stays within bounds

```quint
pure def validTempMillis(t: int): bool = MIN_TEMP_MILLIS <= t and t <= MAX_TEMP_MILLIS
```

### Top-k sampling stays within the maximum vocabulary size

```quint
pure def validTopK(k: int): bool = 1 <= k and k <= MAX_VOCAB
```

### Token IDs stay inside the active vocabulary

```quint
pure def validToken(tok: int, vocabSize: int): bool = 0 <= tok and tok < vocabSize
```

### Merge count never crowds out reserved special tokens

```quint
pure def validMergeCount(vocabSize: int, merges: int): bool =
  validVocab(vocabSize) and merges >= 0 and SPECIAL_TOKENS + merges <= vocabSize
```
