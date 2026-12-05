# Model

The micro-transformer lifecycle: training in bounded batches, tracking loss in
basis points, saving and restoring verified checkpoints, enforcing role-based
admission, protecting telemetry API keys, and declaring the HTTP routes that
drive the machine.

## Domain

### Actors, phases, effects, and telemetry secrecy

A trainer runs training batches and saves checkpoints, a chatter runs inference
on a ready model, and an admin configures telemetry keys, loads checkpoints, and
acknowledges telemetry delivery. The telemetry API key is secret and may leave
the core only through explicit declassification functions.

```quint
import tokenizer.* from "./tokenizer"

type Role = Trainer | Chatter | Admin
type Phase = Untrained | Training | Ready
type SecretTelemetryKey = str

type ModelEffect =
  | TelemetryQueued({ trainStep: int, lossBp: int })
  | CheckpointWritten({ ckptStep: int, ckptHash: int })

type ModelState = {
  phase: Phase,
  vocabSize: int,
  contextLen: int,
  stepCount: int,
  targetSteps: int,
  lastLossBp: int,
  bestLossBp: int,
  checkpointHash: int,
  checkpoints: Set[int],
  telemetryConfigured: bool,
  pendingTelemetry: List[ModelEffect],
  deliveredTelemetry: int,
  inferenceCount: int,
}

type ModelOut = { state: ModelState, out: List[ModelEffect] }

pure val MAX_BATCH_STEPS = 10
pure val MAX_LOSS_BP = 100000

pure val stepsValues = Set(1, 2, 3)
pure val lossBpValues = Set(12000, 28000, 45000)
pure val ckptHashValues = Set(101, 202)
pure val ckptStepValues = Set(1, 2, 3)

pure val initial: ModelState = {
  phase: Untrained,
  vocabSize: 64,
  contextLen: 32,
  stepCount: 0,
  targetSteps: 0,
  lastLossBp: MAX_LOSS_BP,
  bestLossBp: MAX_LOSS_BP,
  checkpointHash: 0,
  checkpoints: Set(),
  telemetryConfigured: false,
  pendingTelemetry: List(),
  deliveredTelemetry: 0,
  inferenceCount: 0,
}
```

### Only whether a telemetry key is configured is exposed in public state

```quint
pure def declassifyTelemetryConfigured(key: SecretTelemetryKey): bool = key != ""
```

### Telemetry egress may release the secret key to the telemetry endpoint

```quint
pure def declassifyToTelemetry(key: SecretTelemetryKey): str = key
```

## Story: Train the micro-transformer

> As a trainer, I want to launch bounded training batches and record each step's
> cross-entropy loss in basis points so the model reaches the ready state with
> monotonic progress.

### Only a trainer or admin may start a training batch when idle

A batch requests between `1` and `MAX_BATCH_STEPS` additional optimization steps
from either `Untrained` or `Ready`.

```quint
pure def canStartTraining(s: ModelState, steps: int, by: Role): bool =
  (by == Trainer or by == Admin)
    and (s.phase == Untrained or s.phase == Ready)
    and steps > 0 and steps <= MAX_BATCH_STEPS

pure def startTraining(s: ModelState, steps: int, by: Role): ModelState =
  { ...s, phase: Training, targetSteps: s.stepCount + steps }
```

### Each training step advances the step counter and queues telemetry

When the final step in the batch finishes, the model transitions automatically
to `Ready`.

```quint
pure def canRecordTrainStep(s: ModelState, lossBp: int, by: Role): bool =
  (by == Trainer or by == Admin)
    and s.phase == Training
    and s.stepCount < s.targetSteps
    and lossBp >= 0 and lossBp <= MAX_LOSS_BP

pure def recordTrainStep(s: ModelState, lossBp: int, by: Role): ModelOut =
  val nextStep = s.stepCount + 1
  val nextBest = if (lossBp < s.bestLossBp) lossBp else s.bestLossBp
  val nextPhase = if (nextStep == s.targetSteps) Ready else Training
  val out = List(TelemetryQueued({ trainStep: nextStep, lossBp: lossBp }))
  {
    state: {
      ...s,
      phase: nextPhase,
      stepCount: nextStep,
      lastLossBp: lossBp,
      bestLossBp: nextBest,
      pendingTelemetry: s.pendingTelemetry.concat(out),
    },
    out: out,
  }
```

### Vocabulary and context stay within tokenizer bounds

```quint
pure def alwaysVocabAndContextBounded(s: ModelState): bool =
  validVocab(s.vocabSize) and validContext(s.contextLen)
```

### Phase and step counters stay consistent

```quint
pure def alwaysPhaseAndStepConsistent(s: ModelState): bool =
  s.stepCount >= 0
    and s.targetSteps >= s.stepCount
    and (s.phase == Untrained implies s.stepCount == 0)
    and (s.phase == Training implies s.stepCount < s.targetSteps)
    and (s.phase == Ready implies s.stepCount > 0)
```

### Reported losses stay within basis-point bounds

```quint
pure def alwaysLossBounded(s: ModelState): bool =
  0 <= s.bestLossBp and s.bestLossBp <= MAX_LOSS_BP
    and 0 <= s.lastLossBp and s.lastLossBp <= MAX_LOSS_BP
```

### Step count never decreases

```quint
pure def stepCountMonotonic(before: ModelState, after: ModelState): bool =
  after.stepCount >= before.stepCount
```

### Best observed loss never increases

```quint
pure def stepBestLossNonIncreasing(before: ModelState, after: ModelState): bool =
  after.bestLossBp <= before.bestLossBp
```

### Every training batch eventually reaches Ready

```quint
pure def leadsToTrainingFinishes(s: ModelState, later: ModelState): bool =
  s.phase == Training implies later.phase == Ready

pure val fair_recordTrainStep = "weak"
```

### The model can finish training

```quint
pure def sometimesTrained(s: ModelState): bool =
  s.phase == Ready and s.stepCount > 0
```

## Story: Save and load verified checkpoints

> As a trainer or admin, I want to snapshot a trained model with a positive
> integrity hash and reload any previously saved checkpoint safely.

### A ready model can save a verified checkpoint

```quint
pure def canSaveCheckpoint(s: ModelState, ckptHash: int, by: Role): bool =
  (by == Trainer or by == Admin)
    and s.phase == Ready
    and s.stepCount > 0
    and ckptHash > 0

pure def saveCheckpoint(s: ModelState, ckptHash: int, by: Role): ModelOut =
  val out = List(CheckpointWritten({ ckptStep: s.stepCount, ckptHash: ckptHash }))
  {
    state: {
      ...s,
      checkpointHash: ckptHash,
      checkpoints: s.checkpoints.union(Set(s.stepCount)),
    },
    out: out,
  }
```

### Only an admin or trainer can reload an existing checkpoint when idle

```quint
pure def canLoadCheckpoint(s: ModelState, ckptStep: int, ckptHash: int, by: Role): bool =
  (by == Admin or by == Trainer)
    and (s.phase == Untrained or s.phase == Ready)
    and s.checkpoints.contains(ckptStep)
    and ckptHash > 0

pure def loadCheckpoint(s: ModelState, ckptStep: int, ckptHash: int, by: Role): ModelState =
  { ...s, phase: Ready, checkpointHash: ckptHash }
```

### Every saved checkpoint step is positive and never ahead of training

```quint
pure def alwaysCheckpointsConsistent(s: ModelState): bool =
  s.checkpointHash >= 0
    and s.checkpoints.forall(c => c > 0 and c <= s.stepCount)
    and (s.checkpoints.size() > 0 implies s.checkpointHash > 0)
```

### A checkpoint can be saved

```quint
pure def sometimesCheckpointed(s: ModelState): bool =
  s.checkpoints.size() > 0 and s.checkpointHash > 0
```

## Story: Serve inference and deliver redacted telemetry

> As an admin or chatter, I want inference served only once the model is ready,
> telemetry keys kept secret from public state, and queued telemetry delivered
> in FIFO order.

### Only an admin configures the secret telemetry key

```quint
pure def canConfigureTelemetryKey(s: ModelState, by: Role): bool =
  by == Admin

pure def configureTelemetryKey(s: ModelState, key: SecretTelemetryKey, by: Role): ModelState =
  { ...s, telemetryConfigured: declassifyTelemetryConfigured(key) }
```

### An admin or trainer acknowledges delivered telemetry in FIFO order

```quint
pure def canAckTelemetry(s: ModelState, by: Role): bool =
  (by == Admin or by == Trainer) and s.pendingTelemetry.length() > 0

pure def ackTelemetry(s: ModelState, by: Role): ModelState =
  {
    ...s,
    pendingTelemetry: s.pendingTelemetry.removeAt(0),
    deliveredTelemetry: s.deliveredTelemetry + 1,
  }
```

### A chatter or admin may run inference once the model is ready

```quint
pure def canRecordInference(s: ModelState, by: Role): bool =
  (by == Chatter or by == Admin) and s.phase == Ready and s.stepCount > 0

pure def recordInference(s: ModelState, by: Role): ModelState =
  { ...s, inferenceCount: s.inferenceCount + 1 }
```

### Queued telemetry contains only valid training step metrics

```quint
pure def alwaysPendingAreTelemetry(s: ModelState): bool =
  s.pendingTelemetry.every(e => match e {
    | TelemetryQueued(t) => t.trainStep > 0 and t.trainStep <= s.stepCount and t.lossBp >= 0 and t.lossBp <= MAX_LOSS_BP
    | _ => false
  })
```

### Delivery and inference counts are never negative

```quint
pure def alwaysCountersNonNeg(s: ModelState): bool =
  s.deliveredTelemetry >= 0 and s.inferenceCount >= 0
```

### Telemetry queue preserves FIFO order across transitions

```quint
pure def stepTelemetryQueueOrder(before: ModelState, via: str, after: ModelState, out: List[ModelEffect]): bool =
  if (via == "ackTelemetry")
    before.pendingTelemetry.length() > 0
      and after.pendingTelemetry == before.pendingTelemetry.tail()
      and after.deliveredTelemetry == before.deliveredTelemetry + 1
  else if (via == "recordTrainStep")
    after.pendingTelemetry == before.pendingTelemetry.concat(out)
      and after.deliveredTelemetry == before.deliveredTelemetry
  else
    after.pendingTelemetry == before.pendingTelemetry
      and after.deliveredTelemetry == before.deliveredTelemetry
```

### Telemetry can be configured and delivered

```quint
pure def sometimesTelemetryConfigured(s: ModelState): bool = s.telemetryConfigured
pure def sometimesTelemetryDelivered(s: ModelState): bool = s.deliveredTelemetry > 0
```

### Inference can run on a ready model

```quint
pure def sometimesInferred(s: ModelState): bool = s.inferenceCount > 0
```

## Story: Expose HTTP endpoints with role enforcement

> As a client of the micro-LLM API, I want every HTTP route declared in the spec
> with its exact method, path, transition, and admitted role so routes cannot
> drift from the machine.

### Read-only state and training SSE routes

```quint
import endpoint.* from "./kinds/endpoint"

pure val modelStateRoute: Endpoint = { method: Get, path: "/api/model/state", does: "", as: "", machine: reflected }
pure val trainStreamRoute: Endpoint = { method: Get, path: "/api/train/stream", does: "", as: "", machine: reflected }
```

### Role-gated model mutation routes

```quint
pure val configureTelemetryRoute: Endpoint = { method: Post, path: "/api/model/telemetry", does: "configureTelemetryKey", as: senderName(Admin), machine: reflected }
pure val startTrainingRoute: Endpoint = { method: Post, path: "/api/train/start", does: "startTraining", as: senderName(Trainer), machine: reflected }
pure val saveCheckpointRoute: Endpoint = { method: Post, path: "/api/checkpoints/save", does: "saveCheckpoint", as: senderName(Trainer), machine: reflected }
pure val loadCheckpointRoute: Endpoint = { method: Post, path: "/api/checkpoints/load", does: "loadCheckpoint", as: senderName(Admin), machine: reflected }
pure val ackTelemetryRoute: Endpoint = { method: Post, path: "/api/telemetry/ack", does: "ackTelemetry", as: senderName(Admin), machine: reflected }
pure val recordInferenceRoute: Endpoint = { method: Post, path: "/api/model/infer", does: "recordInference", as: senderName(Chatter), machine: reflected }
```
