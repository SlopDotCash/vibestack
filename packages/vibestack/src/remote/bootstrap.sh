#!/usr/bin/env bash
# Box prerequisites for `vibestack remote`, run once per box (and again when
# this file changes): base packages, Node, pnpm, Java for Apalache, .NET for
# Dafny (x86_64), a user systemd manager, and the laptop's home directory path
# so worktrees live at the same absolute path on both machines.
#   bash bootstrap.sh <node-version> <laptop-home>
set -euo pipefail
umask 022
LOCAL_BIN="$HOME/.local/bin"
export PATH="$HOME/.vibestack/node/bin:$LOCAL_BIN:$PATH"
note() { printf '\033[2m[remote] box: %s\033[0m\n' "$*" >&2; }
die() { printf '[remote] box: %s\n' "$*" >&2; exit 2; }

# ---------------------------------------------------------------- bootstrap
# bootstrap <node-version>: install the shared toolchain once per box.
cmd_bootstrap() {
  local want="$1" laptop_home="${2:-}" have="" arch
  [[ "$want" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "invalid node version: $want"
  mkdir -p "$LOCAL_BIN" "$HOME/.vibestack"
  local -a missing=()
  command -v git >/dev/null || missing+=(git)
  command -v curl >/dev/null || missing+=(curl ca-certificates)
  command -v flock >/dev/null || missing+=(util-linux)
  command -v xz >/dev/null || missing+=(xz-utils)
  command -v cc >/dev/null || missing+=(build-essential python3)
  command -v ss >/dev/null || missing+=(iproute2)
  # Apalache (quint verify) needs Java; Dafny needs .NET 8, which ships for x86_64 only.
  command -v java >/dev/null || missing+=(openjdk-21-jre-headless)
  if [ "$(uname -m)" = x86_64 ] && ! command -v dotnet >/dev/null; then missing+=(dotnet-sdk-8.0); fi
  if [ "${#missing[@]}" -gt 0 ]; then
    note "installing ${missing[*]}"
    sudo -n DEBIAN_FRONTEND=noninteractive apt-get update -qq >&2
    sudo -n DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends "${missing[@]}" >&2 || note "some packages failed to install: ${missing[*]}"
  fi
  if [ -x "$HOME/.vibestack/node/bin/node" ]; then have="$("$HOME/.vibestack/node/bin/node" -v)"; fi
  if [ "$have" != "$want" ]; then
    case "$(uname -m)" in x86_64) arch=x64 ;; aarch64|arm64) arch=arm64 ;; *) die "unsupported arch $(uname -m)" ;; esac
    note "installing node $want ($arch)"
    local tmp; tmp="$(mktemp -d)"
    curl -fsSL "https://nodejs.org/dist/$want/node-$want-linux-$arch.tar.xz" | tar -xJ -C "$tmp"
    rm -rf "$HOME/.vibestack/node" && mv "$tmp/node-$want-linux-$arch" "$HOME/.vibestack/node" && rm -rf "$tmp"
  fi
  # Node 25+ no longer bundles corepack. pnpm 10 switches itself to the
  # version a project's packageManager field pins.
  if ! [ -x "$HOME/.vibestack/node/bin/pnpm" ]; then
    note "installing pnpm"
    "$HOME/.vibestack/node/bin/npm" install -g --silent pnpm@10 >&2
  fi
  # Services and `systemd-run --user` need a user manager that outlives SSH sessions.
  if command -v loginctl >/dev/null && [ -d /run/systemd/system ]; then
    sudo -n loginctl enable-linger "$USER" >/dev/null 2>&1 || true
  fi
  # Mirror the laptop's home path (e.g. /Users/me) so worktree paths match.
  if [ -n "$laptop_home" ] && [[ "$laptop_home" =~ ^/[A-Za-z0-9._/-]+$ ]] && [ ! -w "$laptop_home" ]; then
    sudo -n mkdir -p "$laptop_home" 2>/dev/null && sudo -n chown "$(id -u):$(id -g)" "$laptop_home" 2>/dev/null \
      || note "cannot create $laptop_home; worktrees will live under ~/vs"
  fi
  echo ok
}

cmd_bootstrap "$@"

