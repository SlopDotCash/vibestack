# spec/model.md, "Story: Serve inference and deliver redacted telemetry"
from __future__ import annotations

from dataclasses import dataclass
import os

import httpx

from gen import model as model_spec
from gen._emulate import NAMESPACE_HEADER, mini_llm_telemetry_url

_DEFAULT_TELEMETRY_ENDPOINT = "http://127.0.0.1:18999"


@dataclass(frozen=True, slots=True)
class TelemetryDelivery:
    delivered: bool
    status_code: int


@dataclass
class _DeliverySink:
    status_code: int = 0


def resolve_telemetry_base_url(override_url: str | None = None) -> str:
    """Resolve telemetry endpoint via gen._emulate / MINI_LLM_TELEMETRY_BASE_URL."""
    if override_url:
        return override_url.rstrip("/")
    env_fallback = os.environ.get("MINI_LLM_TELEMETRY_BASE_URL", _DEFAULT_TELEMETRY_ENDPOINT)
    return mini_llm_telemetry_url(env_fallback).rstrip("/")


async def _send_authorized_metric(
    key: model_spec.SecretTelemetryKey,
    *,
    endpoint: str,
    payload: dict[str, int],
    namespace: str,
    sink: _DeliverySink,
    transport: httpx.AsyncBaseTransport | None,
) -> None:
    """Sole egress function declassifying the telemetry key directly into an outbound POST."""
    bearer = model_spec.declassifyToTelemetry(key)
    req_headers = {
        "Authorization": f"Bearer {bearer}",
        NAMESPACE_HEADER: namespace,
    }
    try:
        async with httpx.AsyncClient(transport=transport, timeout=2.0) as client:
            resp = await client.post(
                f"{endpoint}/v1/metrics",
                json=payload,
                headers=req_headers,
            )
            sink.status_code = resp.status_code
    except httpx.HTTPError:
        sink.status_code = 0


async def deliver_telemetry_metric(
    key: model_spec.SecretTelemetryKey,
    *,
    train_step: int,
    loss_bp: int,
    namespace: str = "default",
    base_url: str | None = None,
    transport: httpx.AsyncBaseTransport | None = None,
) -> TelemetryDelivery:
    """Send redacted training metrics to the telemetry endpoint without returning or logging secrets."""
    endpoint = resolve_telemetry_base_url(base_url)
    sink = _DeliverySink()
    await _send_authorized_metric(
        key,
        endpoint=endpoint,
        payload={"trainStep": train_step, "lossBp": loss_bp},
        namespace=namespace,
        sink=sink,
        transport=transport,
    )
    return TelemetryDelivery(
        delivered=200 <= sink.status_code < 300,
        status_code=sink.status_code,
    )
