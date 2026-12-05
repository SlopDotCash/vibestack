# Chat

Multi-turn chat session state machine managing autoregressive generation
budgets, KV-cache length bounds, oldest-turn history eviction, cancellation, and
session reset.

## Domain

### Chat phases, turns, effects, and initial state

```quint
import tokenizer.* from "./tokenizer"

type ChatPhase = Idle | Generating
type TurnRole = User | Assistant
type Turn = { role: TurnRole, tokenCount: int }

type ChatEffect =
  | TokenStreamed({ tokenId: int, index: int })
  | GenerationDone({ generated: int, cancelled: bool })

type ChatState = {
  phase: ChatPhase,
  contextLen: int,
  maxTokens: int,
  generatedTokens: int,
  kvCacheLen: int,
  history: List[Turn],
  completedTurns: int,
  cancelledCount: int,
}

type ChatOut = { state: ChatState, out: List[ChatEffect] }

pure val MAX_HISTORY = 8
pure val MAX_TURN_TOKENS = 16

pure val promptTokensValues = Set(2, 4, 8)
pure val maxTokensValues = Set(2, 4, 8)
pure val tokenIdValues = Set(6, 7, 12)

pure val initial: ChatState = {
  phase: Idle,
  contextLen: 32,
  maxTokens: 0,
  generatedTokens: 0,
  kvCacheLen: 0,
  history: List(),
  completedTurns: 0,
  cancelledCount: 0,
}

pure def trimHistory(turns: List[Turn]): List[Turn] =
  if (turns.length() > MAX_HISTORY) turns.tail() else turns

pure def clampKv(n: int, cap: int): int =
  if (n > cap) cap else n
```

## Story: Stream a bounded chat generation

> As a user chatting with NanoLoom, I want each prompt to stream at most
> `maxTokens` tokens while keeping KV-cache length and conversation history
> strictly bounded.

### Starting generation appends the user prompt and arms the token budget

```quint
pure def canStartGeneration(s: ChatState, promptTokens: int, maxTokens: int): bool =
  s.phase == Idle
    and promptTokens > 0 and promptTokens <= MAX_TURN_TOKENS
    and maxTokens > 0 and maxTokens <= MAX_GEN_TOKENS

pure def startGeneration(s: ChatState, promptTokens: int, maxTokens: int): ChatState =
  val nextHistory = trimHistory(s.history.append({ role: User, tokenCount: promptTokens }))
  {
    ...s,
    phase: Generating,
    maxTokens: maxTokens,
    generatedTokens: 0,
    kvCacheLen: clampKv(s.kvCacheLen + promptTokens, s.contextLen),
    history: nextHistory,
  }
```

### Streaming a token spends budget and completes on EOS or budget exhaustion

```quint
pure def canStreamToken(s: ChatState, tokenId: int, eos: bool): bool =
  s.phase == Generating
    and s.generatedTokens < s.maxTokens
    and validToken(tokenId, MAX_VOCAB)

pure def streamToken(s: ChatState, tokenId: int, eos: bool): ChatOut =
  val nextGen = s.generatedTokens + 1
  val done = eos or nextGen == s.maxTokens
  val nextKv = clampKv(s.kvCacheLen + 1, s.contextLen)
  val nextHistory = if (done) trimHistory(s.history.append({ role: Assistant, tokenCount: nextGen })) else s.history
  val out =
    if (done) List(
      TokenStreamed({ tokenId: tokenId, index: nextGen }),
      GenerationDone({ generated: nextGen, cancelled: false }),
    )
    else List(TokenStreamed({ tokenId: tokenId, index: nextGen }))
  {
    state: {
      ...s,
      phase: if (done) Idle else Generating,
      generatedTokens: nextGen,
      kvCacheLen: nextKv,
      history: nextHistory,
      completedTurns: if (done) s.completedTurns + 1 else s.completedTurns,
    },
    out: out,
  }
```

### Conversation history never exceeds the turn cap

```quint
pure def alwaysHistoryBounded(s: ChatState): bool =
  s.history.length() <= MAX_HISTORY
```

### KV-cache length stays within the context window

```quint
pure def alwaysKvCacheBounded(s: ChatState): bool =
  0 <= s.kvCacheLen and s.kvCacheLen <= s.contextLen and validContext(s.contextLen)
```

### Generation budget stays within bounds and Generating always has budget left

```quint
pure def alwaysTokenBudgetBounded(s: ChatState): bool =
  0 <= s.generatedTokens
    and s.generatedTokens <= s.maxTokens
    and s.maxTokens <= MAX_GEN_TOKENS
    and (s.phase == Generating implies s.generatedTokens < s.maxTokens)
```

### Every streamed token advances the generated token count by one

```quint
pure def stepStreamTokenAdvances(before: ChatState, via: str, after: ChatState): bool =
  via == "streamToken" implies after.generatedTokens == before.generatedTokens + 1
```

### Every generation eventually returns to Idle

```quint
pure def leadsToGenerationEnds(s: ChatState, later: ChatState): bool =
  s.phase == Generating implies later.phase == Idle

pure val fair_streamToken = "weak"
```

### A generation can run and complete

```quint
pure def sometimesGenerating(s: ChatState): bool = s.phase == Generating
pure def sometimesCompleted(s: ChatState): bool = s.completedTurns > 0
```

## Story: Cancel generation or reset the chat session

> As a user, I want to cancel an in-flight stream cleanly or clear my
> conversation history and KV cache when idle.

### Cancelling an active stream returns immediately to Idle

```quint
pure def canCancelGeneration(s: ChatState): bool =
  s.phase == Generating

pure def cancelGeneration(s: ChatState): ChatOut =
  val out = List(GenerationDone({ generated: s.generatedTokens, cancelled: true }))
  {
    state: {
      ...s,
      phase: Idle,
      cancelledCount: s.cancelledCount + 1,
    },
    out: out,
  }
```

### Resetting while idle clears history and KV cache

```quint
pure def canResetChat(s: ChatState): bool =
  s.phase == Idle

pure def resetChat(s: ChatState): ChatState =
  { ...initial, contextLen: s.contextLen }
```

### Completion and cancellation counters are never negative

```quint
pure def alwaysCountersNonNeg(s: ChatState): bool =
  s.completedTurns >= 0 and s.cancelledCount >= 0
```

### A stream can be cancelled and history can fill to capacity

```quint
pure def sometimesCancelled(s: ChatState): bool = s.cancelledCount > 0
pure def sometimesHistoryFull(s: ChatState): bool = s.history.length() == MAX_HISTORY
```
