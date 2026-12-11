# spec/model.md, "Story: Expose HTTP endpoints with role enforcement"
# spec/chat.md, "Story: Stream a bounded chat generation"
# spec/tokenizer.md, "Story: Validate vocabulary and sampling parameters"
# spec/model.md, "Story: Train the micro-transformer"
# spec/model.md, "Story: Save and load verified checkpoints"
# spec/model.md, "Story: Serve inference and deliver redacted telemetry"
# spec/chat.md, "Story: Cancel generation or reset the chat session"
from __future__ import annotations

import argparse
from collections.abc import AsyncGenerator, AsyncIterator
from contextlib import asynccontextmanager
import ipaddress
import json
from pathlib import Path
import socket
import sys
from typing import Any

from fastapi import FastAPI, Header, HTTPException, Query, Request
from fastapi.responses import FileResponse, HTMLResponse, StreamingResponse
from pydantic import BaseModel, ConfigDict, Field
import uvicorn

from gen import model as model_spec
from gen import model_kinds
from gen import tokenizer as tok_spec
from gen._machine import Sender

from .actors_auth import authenticate_role
from .service import NanoLoomService

PROJECT_ROOT = Path(__file__).resolve().parents[2]
WEB_DIR = Path(__file__).resolve().parent / "web"


class TrainStartBody(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    steps: int = Field(default=5, ge=1, le=model_spec.MAX_BATCH_STEPS)
    lr: float = Field(default=0.04, gt=0.0, le=1.0)


class TelemetryConfigBody(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    key: str


class LoadCheckpointBody(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    ckptStep: int = Field(ge=1)


class ChatStreamBody(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    prompt: str = Field(min_length=1, max_length=240)
    maxTokens: int = Field(default=16, ge=1, le=tok_spec.MAX_GEN_TOKENS)
    tempMillis: int = Field(default=600, ge=tok_spec.MIN_TEMP_MILLIS, le=tok_spec.MAX_TEMP_MILLIS)
    topK: int = Field(default=8, ge=1, le=tok_spec.MAX_VOCAB)
    seed: int = Field(default=7)


class RawEventBody(BaseModel):
    model_config = ConfigDict(extra="allow")
    type: str


def _sse_line(event: str, data: Any) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


def _resolve_role_header(
    x_actor_role: str = Header(default="Chatter", alias="X-Actor-Role"),
) -> Sender[model_spec.Role]:
    try:
        return authenticate_role(x_actor_role)
    except ValueError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc


def create_app(
    service: NanoLoomService | None = None,
    *,
    checkpoint_dir: Path | None = None,
    telemetry_base_url: str | None = None,
    announce_url: str | None = None,
) -> FastAPI:
    """Create the FastAPI application with all spec/model.md routes bound via bind_fastapi_router."""
    svc = service or NanoLoomService(
        checkpoint_dir=checkpoint_dir,
        telemetry_base_url=telemetry_base_url,
    )
    owns_service = service is None

    @asynccontextmanager
    async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
        if announce_url:
            sys.stdout.write(f"Local: {announce_url}\n")
            sys.stdout.flush()
        yield
        if owns_service:
            svc.close()

    app = FastAPI(title="NanoLoom Micro-LLM Studio", version="0.1.0", lifespan=lifespan)
    app.state.service = svc

    async def handle_model_state() -> dict[str, Any]:
        wire = await svc.model_state_wire()
        return {
            "state": wire,
            "parameters": svc.lm.parameter_count,
            "vocabSize": svc.tokenizer.vocab_size,
            "lossHistory": svc.loss_history,
        }

    async def handle_train_stream(
        steps: int = Query(default=5, ge=1, le=model_spec.MAX_BATCH_STEPS),
        x_actor_role: str = Header(default="Trainer", alias="X-Actor-Role"),
    ) -> StreamingResponse:
        try:
            sender = authenticate_role(x_actor_role)
        except ValueError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc
        if sender.role not in model_spec.ADMITS["startTraining"]:
            raise HTTPException(status_code=403, detail="Trainer or Admin role required")

        async def _gen() -> AsyncIterator[str]:
            try:
                async for frame in svc.train_batch(steps, role=sender.role):
                    yield _sse_line("step", frame)
                yield _sse_line("done", {"state": await svc.model_state_wire()})
            except (PermissionError, ValueError, RuntimeError) as exc:
                yield _sse_line("error", {"detail": str(exc)})

        return StreamingResponse(_gen(), media_type="text/event-stream")

    async def handle_configure_telemetry(
        body: TelemetryConfigBody,
        x_actor_role: str = Header(default="Admin", alias="X-Actor-Role"),
    ) -> dict[str, Any]:
        res = await svc.configure_telemetry(body.key, role=x_actor_role)
        if not res.accepted:
            status = 403 if res.error == "NotAdmitted" else 400
            raise HTTPException(status_code=status, detail=res.error or "refused")
        return {"state": await svc.model_state_wire()}

    async def handle_start_training(
        body: TrainStartBody,
        x_actor_role: str = Header(default="Trainer", alias="X-Actor-Role"),
    ) -> dict[str, Any]:
        frames: list[dict[str, Any]] = []
        try:
            async for frame in svc.train_batch(body.steps, role=x_actor_role, lr=body.lr):
                frames.append(frame)
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        return {"state": await svc.model_state_wire(), "frames": frames}

    async def handle_save_checkpoint(
        x_actor_role: str = Header(default="Trainer", alias="X-Actor-Role"),
    ) -> dict[str, Any]:
        try:
            _state, saved = await svc.save_checkpoint(role=x_actor_role)
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        return {
            "state": await svc.model_state_wire(),
            "checkpoint": {
                "step": saved.step,
                "sha256": saved.sha256,
                "hashInt": saved.hash_int,
            },
        }

    async def handle_load_checkpoint(
        body: LoadCheckpointBody,
        x_actor_role: str = Header(default="Admin", alias="X-Actor-Role"),
    ) -> dict[str, Any]:
        try:
            await svc.load_checkpoint(body.ckptStep, role=x_actor_role)
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc
        except FileNotFoundError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        return {"state": await svc.model_state_wire()}

    async def handle_ack_telemetry(
        x_actor_role: str = Header(default="Admin", alias="X-Actor-Role"),
    ) -> dict[str, Any]:
        res = await svc.dispatch_model_event({"type": "ackTelemetry"}, role=x_actor_role)
        if not res.accepted:
            status = 403 if res.error == "NotAdmitted" else 409
            raise HTTPException(status_code=status, detail=res.error or "refused")
        return {"state": await svc.model_state_wire()}

    async def handle_record_inference(
        x_actor_role: str = Header(default="Chatter", alias="X-Actor-Role"),
    ) -> dict[str, Any]:
        res = await svc.dispatch_model_event({"type": "recordInference"}, role=x_actor_role)
        if not res.accepted:
            status = 403 if res.error == "NotAdmitted" else 409
            raise HTTPException(status_code=status, detail=res.error or "refused")
        return {"state": await svc.model_state_wire()}

    model_kinds.bind_fastapi_router(
        app,
        {
            "modelStateRoute": handle_model_state,
            "trainStreamRoute": handle_train_stream,
            "configureTelemetryRoute": handle_configure_telemetry,
            "startTrainingRoute": handle_start_training,
            "saveCheckpointRoute": handle_save_checkpoint,
            "loadCheckpointRoute": handle_load_checkpoint,
            "ackTelemetryRoute": handle_ack_telemetry,
            "recordInferenceRoute": handle_record_inference,
        },
        auth=_resolve_role_header,
    )

    @app.get("/api/chat/state")
    async def get_chat_state() -> dict[str, Any]:
        return {
            "state": await svc.chat_state_wire(),
            "transcript": svc.chat_transcript,
        }

    @app.post("/api/chat/stream")
    async def post_chat_stream(
        body: ChatStreamBody,
        x_actor_role: str = Header(default="Chatter", alias="X-Actor-Role"),
    ) -> StreamingResponse:
        current_model = await svc.model_state()
        try:
            sender = authenticate_role(x_actor_role)
        except ValueError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc
        if sender.role not in model_spec.ADMITS["recordInference"]:
            raise HTTPException(status_code=403, detail="Chatter or Admin role required")
        if not model_spec.canRecordInference(current_model, sender.role):
            raise HTTPException(status_code=409, detail="Model must be trained (Ready) before chatting")

        async def _token_stream() -> AsyncIterator[str]:
            try:
                async for tok in svc.stream_chat(
                    body.prompt,
                    role=sender.role,
                    max_tokens=body.maxTokens,
                    temp_millis=body.tempMillis,
                    top_k=body.topK,
                    seed=body.seed,
                ):
                    yield _sse_line("token", tok)
                yield _sse_line(
                    "done",
                    {
                        "chat": await svc.chat_state_wire(),
                        "model": await svc.model_state_wire(),
                        "transcript": svc.chat_transcript,
                    },
                )
            except (PermissionError, ValueError) as exc:
                yield _sse_line("error", {"detail": str(exc)})

        return StreamingResponse(_token_stream(), media_type="text/event-stream")

    @app.post("/api/chat/cancel")
    async def post_chat_cancel() -> dict[str, Any]:
        try:
            await svc.cancel_chat()
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        return {"state": await svc.chat_state_wire()}

    @app.post("/api/chat/reset")
    async def post_chat_reset() -> dict[str, Any]:
        try:
            await svc.reset_chat()
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        return {"state": await svc.chat_state_wire(), "transcript": svc.chat_transcript}

    @app.post("/api/model/events")
    async def post_model_event(
        body: RawEventBody,
        x_actor_role: str = Header(default="Trainer", alias="X-Actor-Role"),
    ) -> dict[str, Any]:
        res = await svc.dispatch_model_event(body.model_dump(), role=x_actor_role)
        if not res.accepted:
            status = 403 if res.error == "NotAdmitted" else 409
            raise HTTPException(status_code=status, detail=res.error or "refused")
        return {"state": await svc.model_state_wire(), "out": res.out}

    @app.post("/api/chat/events")
    async def post_chat_event(body: RawEventBody) -> dict[str, Any]:
        res = await svc.dispatch_chat_event(body.model_dump())
        if not res.accepted:
            raise HTTPException(status_code=409, detail=res.error or "refused")
        return {"state": await svc.chat_state_wire(), "out": res.out}

    @app.get("/__vibestack/app-dir")
    async def get_app_dir(request: Request) -> dict[str, str]:
        if request.headers.get("origin") is not None:
            raise HTTPException(status_code=404, detail="Not found")
        sec_fetch = request.headers.get("sec-fetch-site")
        if sec_fetch is not None and sec_fetch != "none":
            raise HTTPException(status_code=404, detail="Not found")
        client_host = request.client.host if request.client else ""
        if not (client_host in ("127.0.0.1", "::1", "localhost") or client_host.startswith("127.")):
            raise HTTPException(status_code=404, detail="Not found")
        return {"root": str(PROJECT_ROOT), "name": "mini-llm", "lang": "python"}

    @app.get("/", response_class=HTMLResponse)
    async def serve_index() -> HTMLResponse:
        return HTMLResponse((WEB_DIR / "index.html").read_text(encoding="utf-8"))

    @app.get("/static/styles.css")
    async def serve_css() -> FileResponse:
        return FileResponse(WEB_DIR / "styles.css", media_type="text/css")

    @app.get("/static/app.js")
    async def serve_js() -> FileResponse:
        return FileResponse(WEB_DIR / "app.js", media_type="application/javascript")

    return app


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(description="NanoLoom Micro-LLM FastAPI Console")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args(argv)

    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    sock.bind((args.host, args.port))
    sock.listen(64)
    bound_host, bound_port = sock.getsockname()[:2]
    announce_host = "127.0.0.1" if ipaddress.ip_address(bound_host).is_unspecified else bound_host
    url = f"http://{announce_host}:{bound_port}"

    app = create_app(announce_url=url)
    config = uvicorn.Config(app, host=bound_host, port=bound_port, log_level="warning")
    server = uvicorn.Server(config)
    try:
        server.run(sockets=[sock])
    finally:
        sock.close()


if __name__ == "__main__":
    main()
