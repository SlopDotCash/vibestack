FROM ghcr.io/astral-sh/uv:python3.13-bookworm-slim AS builder
WORKDIR /app
COPY pyproject.toml ./
COPY gen ./gen
COPY src ./src
RUN uv sync --no-dev

FROM python:3.13-slim-bookworm AS runtime
WORKDIR /app
RUN useradd --create-home --shell /usr/sbin/nologin app
COPY --from=builder /app/.venv /app/.venv
COPY --from=builder /app/gen /app/gen
COPY --from=builder /app/src /app/src
ENV PATH="/app/.venv/bin:$PATH" PYTHONPATH=".:src"
USER app
EXPOSE 8000
CMD ["python", "-m", "mini_llm.server", "--host", "0.0.0.0", "--port", "8000"]
