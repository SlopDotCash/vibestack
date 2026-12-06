import type { ScaffoldPlan } from "../plan.ts";
import { COUNTER_SPEC_INDEX_MD, COUNTER_SPEC_MD, baseCheckWorkflow, json, toIdent, writeFiles } from "./shared.ts";

export interface RustCounterFilesOptions {
  readonly packageName: string;
  readonly genCrateName: string;
  readonly displayName?: string;
}

export const RUST_TOOLCHAIN_TOML = `[toolchain]
channel = "stable"
components = ["clippy", "rustfmt"]
`;

export const RUST_DENY_TOML = `[advisories]
yanked = "deny"

[licenses]
allow = [
  "MIT",
  "Apache-2.0",
  "Apache-2.0 WITH LLVM-exception",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "ISC",
  "Unicode-3.0",
  "Zlib",
]

[bans]
multiple-versions = "warn"
wildcards = "deny"

[sources]
unknown-registry = "deny"
unknown-git = "deny"
`;

export function buildRustLintsSection(prefix: "workspace.lints" | "lints"): string {
  return `[${prefix}.rust]
unsafe_code = "forbid"

[${prefix}.clippy]
unwrap_used = "deny"
expect_used = "deny"
panic = "deny"
todo = "deny"
unimplemented = "deny"
dbg_macro = "deny"
exit = "deny"
mem_forget = "deny"
await_holding_lock = "deny"
undocumented_unsafe_blocks = "deny"`;
}

export function buildRustWorkspaceCargoHeader(
  members: readonly string[],
  resolver: "2" | "3" = "3",
): string {
  const memberList = members.map((member) => JSON.stringify(member)).join(", ");
  return `[workspace]
members = [${memberList}]
resolver = "${resolver}"

${buildRustLintsSection("workspace.lints")}

[profile.dev]
debug = "line-tables-only"

[profile.dev.package."*"]
debug = 0`;
}

export function buildRustCounterCargoToml(options: RustCounterFilesOptions): string {
  return `${buildRustWorkspaceCargoHeader(["gen"])}

[package]
name = "${options.packageName}"
version = "0.1.0"
edition = "2024"

[lints]
workspace = true

[dependencies]
${options.genCrateName} = { path = "gen" }
serde_json = "1"
`;
}

export function buildRustCounterLibRs(genCrateName: string): string {
  return `#![forbid(unsafe_code)]
// spec/counter/index.md, "Story: Count up"

use core::convert::Infallible;
pub use ${genCrateName}::counter::Counter;
use ${genCrateName}::counter_machine::{Machine, MachineError};

pub struct CounterService {
    machine: Machine,
}

impl Default for CounterService {
    fn default() -> Self {
        Self::new()
    }
}

impl CounterService {
    pub fn new() -> Self {
        Self {
            machine: Machine::new(),
        }
    }

    pub fn state(&self) -> Result<Counter, MachineError<Infallible>> {
        self.machine.get()
    }

    pub fn increment(&self, amount: i64) -> Result<Counter, MachineError<Infallible>> {
        self.machine.send_increment(amount)
    }

    pub fn reset(&self) -> Result<Counter, MachineError<Infallible>> {
        self.machine.send_reset()
    }

    pub fn receive(&self, raw: &serde_json::Value) -> Result<Counter, MachineError<Infallible>> {
        self.machine.receive(raw)
    }
}
`;
}

export function buildRustCounterDriverRs(packageName: string, genCrateName: string): string {
  return `#![forbid(unsafe_code)]
// spec/counter/index.md, "Story: Count up"

use ${packageName}::CounterService;
use std::collections::BTreeMap;
use std::io;
use ${genCrateName}::_conformance::{ConformanceDriver, StepResult, run_jsonl_v2};

struct CounterDriver {
    entities: BTreeMap<String, CounterService>,
}

impl CounterDriver {
    fn new() -> Self {
        Self {
            entities: BTreeMap::new(),
        }
    }

    fn entity(&mut self, key: &str) -> &CounterService {
        self.entities.entry(key.to_string()).or_default()
    }

    fn state_json(&mut self, key: &str) -> serde_json::Value {
        self.entity(key)
            .state()
            .ok()
            .and_then(|s| serde_json::to_value(s).ok())
            .unwrap_or(serde_json::Value::Null)
    }
}

impl ConformanceDriver for CounterDriver {
    fn init(&mut self, keys: Option<&[String]>) -> serde_json::Value {
        self.entities.clear();
        let first = keys
            .and_then(|ks| ks.first())
            .map(String::as_str)
            .unwrap_or("default");
        self.state_json(first)
    }

    fn step(
        &mut self,
        key: &str,
        event: serde_json::Value,
        _by: Option<serde_json::Value>,
    ) -> StepResult {
        match self.entity(key).receive(&event) {
            Ok(next) => StepResult::applied(
                serde_json::to_value(next).unwrap_or(serde_json::Value::Null),
            ),
            Err(_) => StepResult::refused(self.state_json(key), "rejected", "event refused"),
        }
    }

    fn raw(
        &mut self,
        key: &str,
        raw: serde_json::Value,
        by: Option<serde_json::Value>,
    ) -> StepResult {
        self.step(key, raw, by)
    }

    fn observe(&mut self, key: &str) -> Option<serde_json::Value> {
        Some(self.state_json(key))
    }
}

fn main() -> io::Result<()> {
    let mut driver = CounterDriver::new();
    run_jsonl_v2(&mut driver)
}
`;
}

export function buildRustCounterTestRs(packageName: string): string {
  return `// spec/counter/index.md, "Story: Count up"

use ${packageName}::CounterService;

#[test]
fn increments_and_resets_counter() {
    let service = CounterService::new();
    let s1 = service.increment(2);
    assert!(s1.is_ok());
    assert_eq!(s1.map(|s| s.value), Ok(2));
    let s2 = service.reset();
    assert!(s2.is_ok());
    assert_eq!(s2.map(|s| s.value), Ok(0));
}

#[test]
fn refuses_non_positive_increment_and_reset_at_zero() {
    let service = CounterService::new();
    assert!(service.increment(0).is_err());
    assert!(service.reset().is_err());
}
`;
}

export function scaffoldRust(plan: ScaffoldPlan): void {
  const crateName = toIdent(plan.projectName);
  const genCrateName = "vs_spec_gen";

  writeFiles(plan.targetDir, {
    ".gitignore": `target/\ngen/\n.cache/\n.spec-cache/\n.studio/\n.DS_Store\n`,
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: false,
      vibestackVersion: plan.vibestackVersion,
      rust: { targetDirs: ["target"] },
    }),
    "rust-toolchain.toml": RUST_TOOLCHAIN_TOML,
    "deny.toml": RUST_DENY_TOML,
    "Cargo.toml": buildRustCounterCargoToml({
      packageName: crateName,
      genCrateName,
      displayName: plan.projectName,
    }),
    "vibestack.json": json({
      defaults: { lang: "rust" },
      spec: {
        owners: {
          counter: {
            dir: ".",
            lang: "rust",
            drivers: {
              counter: "cargo run --quiet --bin driver",
            },
          },
        },
      },
      studio: {
        dev: `cargo run --bin ${crateName}`,
        build: "cargo build --release",
      },
    }),
    "spec/index.md": COUNTER_SPEC_INDEX_MD,
    "spec/counter/index.md": COUNTER_SPEC_MD,
    "src/lib.rs": buildRustCounterLibRs(genCrateName),
    "src/main.rs": `#![forbid(unsafe_code)]
// spec/counter/index.md, "Story: Count up"

use ${crateName}::CounterService;

fn main() {
    let service = CounterService::new();
    if let Ok(state) = service.increment(1) {
        println!("${plan.projectName}: value={}", state.value);
    }
}
`,
    "src/bin/driver.rs": buildRustCounterDriverRs(crateName, genCrateName),
    "tests/counter.rs": buildRustCounterTestRs(crateName),
    Dockerfile: `FROM rust:1-slim-bookworm AS builder
WORKDIR /app
COPY rust-toolchain.toml Cargo.toml Cargo.lock ./
COPY gen ./gen
COPY src ./src
RUN cargo build --release --bin ${crateName} --locked

FROM debian:bookworm-slim AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/* \\
  && useradd --create-home --shell /usr/sbin/nologin app
COPY --from=builder /app/target/release/${crateName} /usr/local/bin/${crateName}
USER app
CMD ["${crateName}"]
`,
    "README.md": `# ${plan.projectName}\n\nPure Rust Vibestack workspace (zero \`package.json\`).\n\n\`\`\`bash\nvibestack check\n\`\`\`\n`,
  });
}
