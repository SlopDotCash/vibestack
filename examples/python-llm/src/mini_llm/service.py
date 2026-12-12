# spec/model.md, "Story: Train the micro-transformer"
# spec/model.md, "Story: Save and load verified checkpoints"
# spec/model.md, "Story: Serve inference and deliver redacted telemetry"
# spec/chat.md, "Story: Stream a bounded chat generation"
# spec/chat.md, "Story: Cancel generation or reset the chat session"
from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
import tempfile
from typing import Any

from gen import chat as chat_spec
from gen import chat_machine
from gen import model as model_spec
from gen import model_machine
from gen._machine import to_wire

from .actors_auth import authenticate_role
from .checkpoint import SavedCheckpoint, load_checkpoint_verified, save_checkpoint_atomic
from .corpus import corpus_texts
from .telemetry_egress import TelemetryDelivery, deliver_telemetry_metric
from .tokenizer import EOS_ID, BPETokenizer
from .transformer import MicroTransformerLM, TransformerConfig


@dataclass(frozen=True, slots=True)
class DispatchResult:
    accepted: bool
    state: Any
    out: list[dict[str, Any]]
    error: str | None = None


@lru_cache(maxsize=1)
def _default_tokenizer_and_corpus() -> tuple[BPETokenizer, tuple[tuple[int, ...], ...]]:
    texts = corpus_texts()
    tokenizer = BPETokenizer.train(texts, target_vocab_size=model_spec.initial.vocabSize)
    encoded = tuple(tokenizer.encode(text, add_bos=True, add_eos=True) for text in texts)
    return tokenizer, encoded


class NanoLoomService:
    """Application service wrapping generated AsyncMachines around the Micro-Transformer."""

    def __init__(
        self,
        *,
        checkpoint_dir: Path | None = None,
        telemetry_base_url: str | None = None,
        model_store: model_machine.MachineStore | None = None,
        chat_store: chat_machine.MachineStore | None = None,
        seed: int = 42,
    ) -> None:
        self._temp_dir: tempfile.TemporaryDirectory[str] | None = None
        if checkpoint_dir is None:
            self._temp_dir = tempfile.TemporaryDirectory(prefix="nanoloom-ckpt-")
            self.checkpoint_dir = Path(self._temp_dir.name)
        else:
            self.checkpoint_dir = checkpoint_dir
            self.checkpoint_dir.mkdir(parents=True, exist_ok=True)

        self._telemetry_base_url = telemetry_base_url
        self._telemetry_key: model_spec.SecretTelemetryKey | None = None

        self.model_machine = model_machine.AsyncMachine(
            store=model_store if model_store is not None else model_machine.MemoryStore(),
            key="model",
        )
        self.chat_machine = chat_machine.AsyncMachine(
            store=chat_store if chat_store is not None else chat_machine.MemoryStore(),
            key="chat",
        )

        self.tokenizer, self._corpus_sequences = _default_tokenizer_and_corpus()
        self.lm = MicroTransformerLM(
            TransformerConfig(
                vocab_size=self.tokenizer.vocab_size,
                context_len=model_spec.initial.contextLen,
                d_model=20,
                n_heads=2,
                d_ff=40,
                seed=seed,
            )
        )
        self._batch_cursor: int = 0
        self._loss_history: list[dict[str, Any]] = []
        self._chat_transcript: list[dict[str, str]] = []
        self._saved_checkpoints: dict[int, SavedCheckpoint] = {}
        self._last_model_out: list[dict[str, Any]] = []
        self._last_chat_out: list[dict[str, Any]] = []

    def close(self) -> None:
        if self._temp_dir is not None:
            self._temp_dir.cleanup()
            self._temp_dir = None

    def reset_machines(self) -> None:
        """Reset in-memory state machines and ephemeral buffers without rebuilding tokenizer or weights."""
        self._telemetry_key = None
        self.model_machine = model_machine.AsyncMachine(
            store=model_machine.MemoryStore(),
            key="model",
        )
        self.chat_machine = chat_machine.AsyncMachine(
            store=chat_machine.MemoryStore(),
            key="chat",
        )
        self._batch_cursor = 0
        self._loss_history.clear()
        self._chat_transcript.clear()
        self._saved_checkpoints.clear()
        self._last_model_out.clear()
        self._last_chat_out.clear()

    @property
    def loss_history(self) -> list[dict[str, Any]]:
        return list(self._loss_history)

    @property
    def chat_transcript(self) -> list[dict[str, str]]:
        return list(self._chat_transcript)

    @property
    def last_model_out(self) -> list[dict[str, Any]]:
        return list(self._last_model_out)

    @property
    def last_chat_out(self) -> list[dict[str, Any]]:
        return list(self._last_chat_out)

    async def model_state(self) -> model_spec.ModelState:
        state: model_spec.ModelState = await self.model_machine.get()
        return state

    async def chat_state(self) -> chat_spec.ChatState:
        state: chat_spec.ChatState = await self.chat_machine.get()
        return state

    async def model_state_wire(self) -> dict[str, Any]:
        return model_spec.encode_state(await self.model_state())

    async def chat_state_wire(self) -> dict[str, Any]:
        return chat_spec.encode_state(await self.chat_state())

    async def dispatch_model_event(self, raw_event: object, role: str) -> DispatchResult:
        """Dispatch a raw wire event through the generated model AsyncMachine."""
        try:
            sender = authenticate_role(role)
        except ValueError as exc:
            self._last_model_out = []
            return DispatchResult(accepted=False, state=await self.model_state(), out=[], error=str(exc))

        parsed = model_spec.parse_event(raw_event)
        if parsed is None:
            self._last_model_out = []
            return DispatchResult(
                accepted=False, state=await self.model_state(), out=[], error="invalid model event"
            )

        res = await self.model_machine.send_full(parsed, by=sender)
        if isinstance(res, model_machine.Err):
            self._last_model_out = []
            return DispatchResult(
                accepted=False,
                state=await self.model_state(),
                out=[],
                error=type(res.error).__name__,
            )

        nxt, accepted = res.value
        emitted_wire: list[dict[str, Any]] = [to_wire(item) for item in nxt.out]
        self._last_model_out = emitted_wire
        if isinstance(accepted.event, model_spec.Event_configureTelemetryKey):
            self._telemetry_key = accepted.event.key
        return DispatchResult(accepted=True, state=nxt.state, out=emitted_wire)

    async def dispatch_chat_event(self, raw_event: object) -> DispatchResult:
        """Dispatch a raw wire event through the generated chat AsyncMachine."""
        parsed = chat_spec.parse_event(raw_event)
        if parsed is None:
            self._last_chat_out = []
            return DispatchResult(
                accepted=False, state=await self.chat_state(), out=[], error="invalid chat event"
            )

        res = await self.chat_machine.send_full(parsed)
        if isinstance(res, chat_machine.Err):
            self._last_chat_out = []
            return DispatchResult(
                accepted=False,
                state=await self.chat_state(),
                out=[],
                error=type(res.error).__name__,
            )

        nxt, _accepted = res.value
        emitted_wire: list[dict[str, Any]] = [to_wire(item) for item in nxt.out]
        self._last_chat_out = emitted_wire
        return DispatchResult(accepted=True, state=nxt.state, out=emitted_wire)

    async def configure_telemetry(self, raw_key: str, *, role: str = "Admin") -> DispatchResult:
        return await self.dispatch_model_event(
            {"type": "configureTelemetryKey", "key": raw_key},
            role=role,
        )

    async def flush_pending_telemetry(self, *, role: str = "Admin") -> list[TelemetryDelivery]:
        """Deliver queued telemetry metrics via telemetry_egress and acknowledge accepted deliveries."""
        deliveries: list[TelemetryDelivery] = []
        if self._telemetry_key is None:
            return deliveries
        while True:
            state = await self.model_state()
            if not state.pendingTelemetry:
                break
            head = state.pendingTelemetry[0]
            if not isinstance(head, model_spec.ModelEffect_TelemetryQueued):
                break
            delivery = await deliver_telemetry_metric(
                self._telemetry_key,
                train_step=head.trainStep,
                loss_bp=head.lossBp,
                base_url=self._telemetry_base_url,
            )
            deliveries.append(delivery)
            if not delivery.delivered:
                break
            ack_res = await self.dispatch_model_event({"type": "ackTelemetry"}, role=role)
            if not ack_res.accepted:
                break
        return deliveries

    def _next_mini_batch(self, batch_size: int = 4) -> list[tuple[int, ...]]:
        n = len(self._corpus_sequences)
        batch = [self._corpus_sequences[(self._batch_cursor + i) % n] for i in range(batch_size)]
        self._batch_cursor = (self._batch_cursor + batch_size) % n
        return batch

    async def train_batch(
        self,
        steps: int,
        *,
        role: str = "Trainer",
        lr: float = 0.04,
    ) -> AsyncIterator[dict[str, Any]]:
        """Start a spec-validated training batch and yield real per-step loss frames."""
        start_res = await self.dispatch_model_event({"type": "startTraining", "steps": steps}, role=role)
        if not start_res.accepted:
            if start_res.error == "NotAdmitted":
                raise PermissionError(f"role {role!r} is not admitted to startTraining")
            raise ValueError(f"startTraining refused: {start_res.error}")

        for _ in range(steps):
            batch = self._next_mini_batch(batch_size=4)
            metrics = self.lm.train_step(batch, lr=lr)
            step_res = await self.dispatch_model_event(
                {"type": "recordTrainStep", "lossBp": metrics.loss_bp},
                role=role,
            )
            if not step_res.accepted:
                raise RuntimeError(f"recordTrainStep refused: {step_res.error}")

            delivered = False
            if self._telemetry_key is not None:
                results = await self.flush_pending_telemetry(role=role)
                delivered = any(r.delivered for r in results)

            state = await self.model_state()
            frame: dict[str, Any] = {
                "stepCount": state.stepCount,
                "targetSteps": state.targetSteps,
                "loss": round(metrics.loss, 4),
                "lossBp": state.lastLossBp,
                "bestLossBp": state.bestLossBp,
                "gradNorm": round(metrics.grad_norm, 4),
                "phase": state.phase,
                "telemetryDelivered": delivered,
                "deliveredTelemetry": state.deliveredTelemetry,
            }
            self._loss_history.append(frame)
            if len(self._loss_history) > 120:
                self._loss_history = self._loss_history[-120:]
            yield frame
            await asyncio.sleep(0)

    async def save_checkpoint(self, *, role: str = "Trainer") -> tuple[model_spec.ModelState, SavedCheckpoint]:
        """Atomically persist weights + tokenizer and record the verified hash in model_machine."""
        if role not in model_spec.ADMITS["saveCheckpoint"]:
            raise PermissionError(f"role {role!r} is not admitted to saveCheckpoint")
        current = await self.model_state()
        if current.phase != "Ready" or current.stepCount <= 0:
            raise ValueError("model must be Ready with stepCount > 0 before saving a checkpoint")
        saved = save_checkpoint_atomic(self.checkpoint_dir, current.stepCount, self.tokenizer, self.lm)
        res = await self.dispatch_model_event(
            {"type": "saveCheckpoint", "ckptHash": saved.hash_int},
            role=role,
        )
        if not res.accepted:
            if res.error == "NotAdmitted":
                raise PermissionError(f"role {role!r} is not admitted to saveCheckpoint")
            raise ValueError(f"saveCheckpoint refused: {res.error}")
        self._saved_checkpoints[saved.step] = saved
        return res.state, saved

    async def load_checkpoint(self, ckpt_step: int, *, role: str = "Admin") -> model_spec.ModelState:
        """SHA-256 verify and reload a previously saved checkpoint into the live model."""
        if role not in model_spec.ADMITS["loadCheckpoint"]:
            raise PermissionError(f"role {role!r} is not admitted to loadCheckpoint")
        ckpt_path = self.checkpoint_dir / f"step_{ckpt_step}.ckpt.json"
        if not ckpt_path.exists():
            raise FileNotFoundError(f"checkpoint for step {ckpt_step} not found")
        loaded_step, _sha, hash_int, loaded_tok, model_payload = load_checkpoint_verified(ckpt_path)
        res = await self.dispatch_model_event(
            {"type": "loadCheckpoint", "ckptStep": loaded_step, "ckptHash": hash_int},
            role=role,
        )
        if not res.accepted:
            if res.error == "NotAdmitted":
                raise PermissionError(f"role {role!r} is not admitted to loadCheckpoint")
            raise ValueError(f"loadCheckpoint refused: {res.error}")
        self.lm.load_state_dict(model_payload)
        self.tokenizer = loaded_tok
        return res.state

    async def stream_chat(
        self,
        prompt: str,
        *,
        role: str = "Chatter",
        max_tokens: int = 16,
        temp_millis: int = 600,
        top_k: int = 8,
        seed: int = 7,
    ) -> AsyncIterator[dict[str, Any]]:
        """Run role-checked autoregressive token streaming governed by model_machine and chat_machine."""
        clean_prompt = prompt.strip()
        if not clean_prompt:
            raise ValueError("prompt must be non-empty")

        formatted = f"u: {clean_prompt} a:"
        prompt_ids = self.tokenizer.encode(formatted, add_bos=True)
        bounded_prompt_len = max(1, min(chat_spec.MAX_TURN_TOKENS, len(prompt_ids)))
        if not chat_spec.canStartGeneration(await self.chat_state(), bounded_prompt_len, max_tokens):
            raise ValueError("startGeneration refused")

        infer_res = await self.dispatch_model_event({"type": "recordInference"}, role=role)
        if not infer_res.accepted:
            if infer_res.error == "NotAdmitted":
                raise PermissionError(f"role {role!r} is not admitted to recordInference")
            raise ValueError(f"model is not Ready for inference ({infer_res.error})")

        start_res = await self.dispatch_chat_event(
            {"type": "startGeneration", "promptTokens": bounded_prompt_len, "maxTokens": max_tokens}
        )
        if not start_res.accepted:
            raise ValueError(f"startGeneration refused: {start_res.error}")

        self._append_transcript("user", clean_prompt)
        generated_ids: list[int] = []
        streamed_pieces: list[str] = []

        for tok in self.lm.stream_generate(
            prompt_ids,
            max_tokens=max_tokens,
            temp_millis=temp_millis,
            top_k=top_k,
            seed=seed,
        ):
            current_chat = await self.chat_state()
            if current_chat.phase != "Generating":
                break
            is_eos = tok == EOS_ID
            tok_res = await self.dispatch_chat_event({"type": "streamToken", "tokenId": tok, "eos": is_eos})
            if not tok_res.accepted:
                break
            generated_ids.append(tok)
            piece = "" if is_eos else self.tokenizer.decode([tok])
            if piece:
                streamed_pieces.append(piece)
            updated_chat: chat_spec.ChatState = tok_res.state
            done = updated_chat.phase == "Idle"
            yield {
                "tokenId": tok,
                "piece": piece,
                "index": updated_chat.generatedTokens,
                "done": done,
                "kvCacheLen": updated_chat.kvCacheLen,
                "phase": updated_chat.phase,
            }
            if done:
                break
            await asyncio.sleep(0)

        if (await self.chat_state()).phase == "Generating":
            await self.dispatch_chat_event({"type": "cancelGeneration"})

        reply_text = "".join(streamed_pieces).strip() or "(eos)"
        self._append_transcript("assistant", reply_text)

    async def cancel_chat(self) -> chat_spec.ChatState:
        res = await self.dispatch_chat_event({"type": "cancelGeneration"})
        if not res.accepted:
            raise ValueError(f"cancelGeneration refused: {res.error}")
        return res.state

    async def reset_chat(self) -> chat_spec.ChatState:
        res = await self.dispatch_chat_event({"type": "resetChat"})
        if not res.accepted:
            raise ValueError(f"resetChat refused: {res.error}")
        self._chat_transcript.clear()
        return res.state

    def _append_transcript(self, role: str, text: str) -> None:
        self._chat_transcript.append({"role": role, "text": text})
        if len(self._chat_transcript) > chat_spec.MAX_HISTORY:
            self._chat_transcript = self._chat_transcript[-chat_spec.MAX_HISTORY :]
