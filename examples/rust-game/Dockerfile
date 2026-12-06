FROM rust:1-slim-bookworm AS builder
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
COPY gen ./gen
COPY crates ./crates
RUN cargo build --release --locked -p vaultbound --bin vaultbound

FROM debian:bookworm-slim AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/* \
  && useradd --create-home --shell /usr/sbin/nologin app
COPY --from=builder /app/target/release/vaultbound /usr/local/bin/vaultbound
USER app
EXPOSE 5173
CMD ["vaultbound", "serve", "--host", "0.0.0.0", "--port", "5173"]
