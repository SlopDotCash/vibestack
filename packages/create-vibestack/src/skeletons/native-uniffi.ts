import type { ScaffoldPlan } from "../plan.ts";
import { COUNTER_SPEC_INDEX_MD, COUNTER_SPEC_MD, baseCheckWorkflow, json, toIdent, toPascal, writeFiles } from "./shared.ts";

export function scaffoldNativeUniffi(plan: ScaffoldPlan): void {
  const coreName = `${toIdent(plan.projectName)}_core`;
  const appPascal = toPascal(plan.projectName);

  writeFiles(plan.targetDir, {
    ".gitignore": `target/\nios/.build/\nios/Generated/\nandroid/.gradle/\nandroid/app/build/\ngen/\n.cache/\n.spec-cache/\n.studio/\n.DS_Store\n`,
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: false,
      vibestackVersion: plan.vibestackVersion,
      rust: { targetDirs: ["target"] },
      extraSpecCachePaths: ["crates/*/.spec-cache"],
    }),
    "Cargo.toml": `[workspace]
members = ["crates/core"]
resolver = "2"
`,
    "uniffi.toml": `[bindings.swift]
module_name = "${appPascal}Core"

[bindings.kotlin]
package_name = "dev.vibestack.${toIdent(plan.projectName)}"
`,
    "vibestack.json": json({
      defaults: { lang: "rust" },
      spec: {
        owners: {
          counter: {
            dir: "crates/core",
            lang: "rust",
            faces: { uniffi: true },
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

[dependencies]
uniffi = { version = "0.29", features = ["cli"] }
`,
    "crates/core/src/lib.rs": `// spec/counter/index.md, "Story: Count up"
uniffi::setup_scaffolding!();

#[derive(Debug, Clone, PartialEq, Eq, uniffi::Record)]
pub struct Counter {
    pub value: i64,
}

#[uniffi::export]
pub fn initial_counter() -> Counter {
    Counter { value: 0 }
}

#[uniffi::export]
pub fn increment_counter(state: Counter, amount: i64) -> Option<Counter> {
    if amount <= 0 {
        return None;
    }
    Some(Counter { value: state.value + amount })
}

#[uniffi::export]
pub fn reset_counter(state: Counter) -> Option<Counter> {
    if state.value <= 0 {
        return None;
    }
    Some(Counter { value: 0 })
}
`,
    "crates/core/src/bin/uniffi-bindgen.rs": `fn main() {
    uniffi::uniffi_bindgen_main();
}
`,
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
    "README.md": `# ${plan.projectName}\n\nRust core + UniFFI native iOS (SwiftUI) and Android (Jetpack Compose) Vibestack workspace.\n`,
  });
}
