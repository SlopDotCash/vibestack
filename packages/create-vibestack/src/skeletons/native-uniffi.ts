import fs from "node:fs";
import path from "node:path";
import type { ScaffoldPlan } from "../plan.ts";
import { buildRustCounterDriverRs, buildRustCounterTestRs } from "./rust.ts";
import { COUNTER_SPEC_INDEX_MD, COUNTER_SPEC_MD, baseCheckWorkflow, json, toIdent, toPascal, writeFiles } from "./shared.ts";

function buildPackageNativeSh(coreName: string, appPascal: string): string {
  return `#!/usr/bin/env bash
set -euo pipefail

MODE="all"
DRY_RUN=0

for arg in "$@"; do
  case "$arg" in
    --ios) MODE="ios" ;;
    --android) MODE="android" ;;
    --all) MODE="all" ;;
    --dry-run) DRY_RUN=1 ;;
    *)
      echo "Usage: $0 [--ios|--android|--all] [--dry-run]" >&2
      exit 2
      ;;
  esac
done

run_cmd() {
  if [ "$DRY_RUN" -eq 1 ]; then
    echo "[dry-run] $*"
  else
    "$@"
  fi
}

package_ios() {
  run_cmd cargo build --release --target aarch64-apple-ios -p "${coreName}" --features uniffi
  run_cmd cargo build --release --target aarch64-apple-ios-sim -p "${coreName}" --features uniffi
  run_cmd mkdir -p ios/Generated dist
  run_cmd cargo run -p "${coreName}" --bin uniffi-bindgen -- generate \\
    --library "target/aarch64-apple-ios/release/lib${coreName}.a" \\
    --language swift \\
    --out-dir ios/Generated
  run_cmd rm -rf "dist/${appPascal}Core.xcframework"
  run_cmd xcodebuild -create-xcframework \\
    -library "target/aarch64-apple-ios/release/lib${coreName}.a" -headers ios/Generated \\
    -library "target/aarch64-apple-ios-sim/release/lib${coreName}.a" -headers ios/Generated \\
    -output "dist/${appPascal}Core.xcframework"
}

package_android() {
  run_cmd mkdir -p android/app/src/main/jniLibs android/app/src/main/java/generated
  run_cmd cargo ndk -t arm64-v8a -t x86_64 -o android/app/src/main/jniLibs build --release -p "${coreName}" --features uniffi
  run_cmd cargo run -p "${coreName}" --bin uniffi-bindgen -- generate \\
    --library "android/app/src/main/jniLibs/arm64-v8a/lib${coreName}.so" \\
    --language kotlin \\
    --out-dir android/app/src/main/java/generated
  if [ "$DRY_RUN" -eq 1 ]; then
    echo "[dry-run] (cd android && ./gradlew :app:assembleRelease)"
  else
    (cd android && ./gradlew :app:assembleRelease)
  fi
}

if [ "$MODE" = "ios" ] || [ "$MODE" = "all" ]; then
  package_ios
fi
if [ "$MODE" = "android" ] || [ "$MODE" = "all" ]; then
  package_android
fi
`;
}

function buildUniffiReleaseWorkflow(): string {
  return `name: Release Native Artifacts
on:
  push:
    tags: ["v*"]
  workflow_dispatch:

jobs:
  ios-xcframework:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
        with:
          targets: aarch64-apple-ios,aarch64-apple-ios-sim
      - run: cargo test --workspace
      - run: bash scripts/package-native.sh --ios

  android-aar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
        with:
          targets: aarch64-linux-android,x86_64-linux-android
      - run: cargo test --workspace
      - run: bash scripts/package-native.sh --android
`;
}

export function scaffoldNativeUniffi(plan: ScaffoldPlan): void {
  const ident = toIdent(plan.projectName);
  const coreName = `${ident}_core`;
  const appPascal = toPascal(plan.projectName);
  const genCrateName = "crates_core_gen";

  writeFiles(plan.targetDir, {
    ".gitignore": `target/\nios/.build/\nios/Generated/\nandroid/.gradle/\nandroid/app/build/\ngen/\n.cache/\n.spec-cache/\n.studio/\n.DS_Store\n`,
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: false,
      vibestackVersion: plan.vibestackVersion,
      rust: { targetDirs: ["target"] },
      extraSpecCachePaths: ["crates/*/.spec-cache"],
    }),
    "Cargo.toml": `[workspace]
members = ["crates/core/gen", "crates/core"]
resolver = "3"

[workspace.lints.rust]
unsafe_code = "forbid"

[workspace.lints.clippy]
unwrap_used = "deny"
expect_used = "deny"
panic = "deny"
todo = "deny"
unimplemented = "deny"
dbg_macro = "deny"

[profile.dev]
debug = "line-tables-only"

[profile.dev.package."*"]
debug = 0
`,
    "uniffi.toml": `[bindings.swift]
module_name = "${appPascal}Core"

[bindings.kotlin]
package_name = "dev.vibestack.${ident}"
`,
    "vibestack.json": json({
      defaults: { lang: "rust" },
      spec: {
        owners: {
          counter: {
            dir: "crates/core",
            lang: "rust",
            faces: { uniffi: true },
            drivers: {
              counter: `cargo run --quiet -p ${coreName} --bin driver`,
            },
          },
          ios: {
            dir: "ios",
            lang: "swift",
          },
          android: {
            dir: "android",
            lang: "kotlin",
          },
        },
      },
      studio: {
        build: "cargo build --release",
      },
    }),
    "spec/index.md": COUNTER_SPEC_INDEX_MD,
    "spec/counter/index.md": COUNTER_SPEC_MD,
    "crates/core/Cargo.toml": `[package]
name = "${coreName}"
version = "0.1.0"
edition = "2024"

[lib]
crate-type = ["cdylib", "staticlib", "lib"]

[lints]
workspace = true

[features]
default = []
uniffi = ["crates_core_gen/uniffi"]

[dependencies]
${genCrateName} = { path = "gen" }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
uniffi = { version = "0.29", features = ["cli"] }
`,
    "crates/core/src/lib.rs": `#![forbid(unsafe_code)]
// spec/counter/index.md, "Story: Count up"

use core::convert::Infallible;
pub use ${genCrateName}::counter::Counter;
use ${genCrateName}::counter_machine::{Machine, MachineError};

#[cfg(feature = "uniffi")]
uniffi::setup_scaffolding!();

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
`,
    "crates/core/src/bin/driver.rs": buildRustCounterDriverRs(coreName, genCrateName),
    "crates/core/src/bin/uniffi-bindgen.rs": `#![forbid(unsafe_code)]
// spec/counter/index.md, "Story: Count up"

fn main() {
    uniffi::uniffi_bindgen_main();
}
`,
    "crates/core/tests/counter.rs": buildRustCounterTestRs(coreName),
    "ios/Package.swift": `// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "${appPascal}",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .library(name: "${appPascal}", targets: ["${appPascal}"]),
    ],
    targets: [
        .target(name: "${appPascal}", path: "Sources/App"),
        .testTarget(name: "${appPascal}Tests", dependencies: ["${appPascal}"], path: "Tests/AppTests"),
    ]
)
`,
    "ios/Sources/App/ContentView.swift": `// spec/counter/index.md, "Story: Count up"
import Foundation

public struct CounterViewModel: Sendable {
    public private(set) var value: Int = 0

    public init() {}

    public mutating func increment(by amount: Int) -> Bool {
        guard amount > 0 else { return false }
        value += amount
        return true
    }

    public mutating func reset() -> Bool {
        guard value > 0 else { return false }
        value = 0
        return true
    }
}
`,
    "ios/Tests/AppTests/CounterTests.swift": `// spec/counter/index.md, "Story: Count up"
import XCTest
@testable import ${appPascal}

final class CounterTests: XCTestCase {
    func testIncrementAndReset() {
        var vm = CounterViewModel()
        XCTAssertTrue(vm.increment(by: 2))
        XCTAssertEqual(vm.value, 2)
        XCTAssertTrue(vm.reset())
        XCTAssertEqual(vm.value, 0)
    }
}
`,
    "android/settings.gradle.kts": `rootProject.name = "${plan.projectName}"
include(":app")
`,
    "android/app/build.gradle.kts": `plugins {
    id("org.jetbrains.kotlin.jvm") version "2.1.0"
}

dependencies {
    testImplementation(kotlin("test"))
}
`,
    "android/app/src/main/kotlin/app/CounterScreen.kt": `// spec/counter/index.md, "Story: Count up"
package app

data class CounterState(val value: Int = 0)

fun incrementCounter(state: CounterState, amount: Int): CounterState? =
    if (amount > 0) CounterState(state.value + amount) else null

fun resetCounter(state: CounterState): CounterState? =
    if (state.value > 0) CounterState(0) else null
`,
    "android/app/src/test/kotlin/app/CounterTest.kt": `// spec/counter/index.md, "Story: Count up"
package app

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull

class CounterTest {
    @Test
    fun incrementsAndResets() {
        val next = incrementCounter(CounterState(), 2)
        assertNotNull(next)
        assertEquals(2, next.value)
        val reset = resetCounter(next)
        assertNotNull(reset)
        assertEquals(0, reset.value)
    }
}
`,
    "scripts/package-native.sh": buildPackageNativeSh(coreName, appPascal),
    ".github/workflows/release.yml": buildUniffiReleaseWorkflow(),
    "README.md": `# ${plan.projectName}\n\nRust core + UniFFI native iOS (SwiftUI) and Android (Jetpack Compose) Vibestack workspace.\n`,
  });
  fs.chmodSync(path.join(plan.targetDir, "scripts/package-native.sh"), 0o755);
}
