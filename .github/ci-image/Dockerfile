FROM ubuntu:24.04

ARG DEBIAN_FRONTEND=noninteractive
ARG NODE_VERSION=26.13.0
ARG PNPM_VERSION=10.24.0
ARG DAFNY_VERSION=4.11.0
ARG DAFNY_SHA256=a46a9ff7cdd720f7955854c78e95df13f4cfe6b80691b05f8654fe19e8267179
ARG QUINT_EVALUATOR_VERSION=v0.7.1
ARG QUINT_EVALUATOR_SHA256=ce0502bdef65dc26c242a9e56379a9bb26de6f3db38f0e3989339d46a542f5eb
ARG PLAYWRIGHT_VERSION=1.65.0

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    git \
    jq \
    python3 \
    unzip \
    xz-utils \
    zstd \
    libatomic1 \
    libicu-dev \
    libnss3 \
    libnspr4 \
    libatk1.0-0t64 \
    libatk-bridge2.0-0t64 \
    libcups2t64 \
    libdrm2 \
    libdbus-1-3 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2t64 \
    libpango-1.0-0 \
    libcairo2 \
    fonts-liberation \
  && rm -rf /var/lib/apt/lists/*

# Node 26 + pnpm
RUN curl -fsSL "https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-linux-x64.tar.xz" -o /tmp/node.tar.xz \
  && tar -xJf /tmp/node.tar.xz -C /usr/local --strip-components=1 \
  && rm -f /tmp/node.tar.xz \
  && npm install -g "pnpm@${PNPM_VERSION}" \
  && node -v && pnpm -v

# Dafny 4.11.0 (includes Z3)
RUN curl --fail --location --retry 3 -o /tmp/dafny.zip \
    "https://github.com/dafny-lang/dafny/releases/download/v${DAFNY_VERSION}/dafny-${DAFNY_VERSION}-x64-ubuntu-22.04.zip" \
  && printf '%s  %s\n' "${DAFNY_SHA256}" /tmp/dafny.zip | sha256sum --check --strict \
  && unzip -q /tmp/dafny.zip -d /opt \
  && rm -f /tmp/dafny.zip \
  && ln -s /opt/dafny/dafny /usr/local/bin/dafny \
  && dafny --version

# Quint Rust evaluator v0.7.1
ENV QUINT_HOME=/opt/quint
RUN mkdir -p "${QUINT_HOME}/rust-evaluator-${QUINT_EVALUATOR_VERSION}" \
  && curl --fail --location --retry 3 -o /tmp/quint_evaluator.tar.gz \
    "https://github.com/quint-co/quint/releases/download/evaluator/${QUINT_EVALUATOR_VERSION}/quint_evaluator-x86_64-unknown-linux-gnu.tar.gz" \
  && printf '%s  %s\n' "${QUINT_EVALUATOR_SHA256}" /tmp/quint_evaluator.tar.gz | sha256sum --check --strict \
  && tar -xzf /tmp/quint_evaluator.tar.gz -C "${QUINT_HOME}/rust-evaluator-${QUINT_EVALUATOR_VERSION}" \
  && rm -f /tmp/quint_evaluator.tar.gz \
  && "${QUINT_HOME}/rust-evaluator-${QUINT_EVALUATOR_VERSION}/quint_evaluator" --help >/dev/null

# Playwright Chromium (both full and headless shell)
ENV PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright
RUN npx -y "playwright@${PLAYWRIGHT_VERSION}" install chromium \
  && chmod -R a+rX "${PLAYWRIGHT_BROWSERS_PATH}" /opt/dafny "${QUINT_HOME}"
