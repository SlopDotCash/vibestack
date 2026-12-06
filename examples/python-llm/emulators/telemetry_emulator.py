# spec/model.md, "Story: Serve inference and deliver redacted telemetry"
from __future__ import annotations

from dataclasses import dataclass, field
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import threading
from typing import Any


def _empty_records() -> list[dict[str, Any]]:
    return []


@dataclass
class _EmulatorState:
    lock: threading.RLock = field(default_factory=threading.RLock)
    metrics: list[dict[str, Any]] = field(default_factory=_empty_records)
    requests: list[dict[str, Any]] = field(default_factory=_empty_records)
    fault_status: int | None = None
    fault_remaining: int = 0

    def reset(self) -> None:
        with self.lock:
            self.metrics.clear()
            self.requests.clear()
            self.fault_status = None
            self.fault_remaining = 0


def _make_handler(state: _EmulatorState) -> type[BaseHTTPRequestHandler]:
    class TelemetryHandler(BaseHTTPRequestHandler):
        def log_message(self, format: str, *args: Any) -> None:
            _ = (format, args)

        def _send_json(self, status: int, body: Any) -> None:
            raw = json.dumps(body).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def _read_json(self) -> dict[str, Any]:
            length = int(self.headers.get("Content-Length", "0") or "0")
            if length <= 0:
                return {}
            raw = self.rfile.read(length).decode("utf-8")
            parsed: Any = json.loads(raw)
            if isinstance(parsed, dict):
                out: dict[str, Any] = {}
                for k, v in parsed.items():  # pyright: ignore[reportUnknownVariableType] -- dynamic JSON object
                    out[str(k)] = v  # pyright: ignore[reportUnknownArgumentType] -- dynamic JSON key
                return out
            return {}

        def do_GET(self) -> None:
            if self.path == "/__control/requests":
                with state.lock:
                    self._send_json(200, {"requests": list(state.requests), "metrics": list(state.metrics)})
                return
            if self.path == "/health":
                self._send_json(200, {"ok": True})
                return
            self._send_json(404, {"error": "not_found"})

        def do_POST(self) -> None:
            body = self._read_json()
            if self.path == "/__control/reset":
                state.reset()
                self._send_json(200, {"ok": True})
                return
            if self.path == "/__control/fault":
                with state.lock:
                    status_val = body.get("status")
                    state.fault_status = int(status_val) if status_val is not None else 503
                    state.fault_remaining = int(body.get("remaining", 1))
                self._send_json(
                    200, {"ok": True, "status": state.fault_status, "remaining": state.fault_remaining}
                )
                return
            if self.path == "/v1/metrics":
                ns = self.headers.get("x-vibestack-namespace", "default")
                auth = self.headers.get("Authorization", "")
                has_bearer = auth.startswith("Bearer ") and len(auth.removeprefix("Bearer ").strip()) > 0
                with state.lock:
                    state.requests.append(
                        {
                            "method": "POST",
                            "path": self.path,
                            "namespace": ns,
                            "authenticated": has_bearer,
                            "body": body,
                        }
                    )
                    if state.fault_status is not None and state.fault_remaining > 0:
                        code = state.fault_status
                        state.fault_remaining -= 1
                        if state.fault_remaining == 0:
                            state.fault_status = None
                        self._send_json(code, {"error": "injected_fault"})
                        return
                    if not has_bearer:
                        self._send_json(401, {"error": "missing_bearer_token"})
                        return
                    state.metrics.append(
                        {
                            "namespace": ns,
                            "trainStep": int(body.get("trainStep", 0)),
                            "lossBp": int(body.get("lossBp", 0)),
                        }
                    )
                self._send_json(202, {"accepted": True, "count": len(state.metrics)})
                return
            self._send_json(404, {"error": "not_found"})

    return TelemetryHandler


class TelemetryEmulatorServer:
    """Stateful loopback HTTP telemetry emulator registered in emulators/manifest.json."""

    def __init__(self, host: str = "127.0.0.1", port: int = 0) -> None:
        self._state = _EmulatorState()
        self._server = ThreadingHTTPServer((host, port), _make_handler(self._state))
        self._thread: threading.Thread | None = None

    @property
    def base_url(self) -> str:
        addr = self._server.server_address
        return f"http://{addr[0]}:{addr[1]}"

    @property
    def metrics(self) -> list[dict[str, Any]]:
        with self._state.lock:
            return list(self._state.metrics)

    @property
    def requests(self) -> list[dict[str, Any]]:
        with self._state.lock:
            return list(self._state.requests)

    def start(self) -> TelemetryEmulatorServer:
        self._thread = threading.Thread(target=self._server.serve_forever, daemon=True)
        self._thread.start()
        return self

    def stop(self) -> None:
        self._server.shutdown()
        self._server.server_close()
        if self._thread is not None:
            self._thread.join(timeout=2.0)

    def __enter__(self) -> TelemetryEmulatorServer:
        return self.start()

    def __exit__(self, *_exc: object) -> None:
        self.stop()
