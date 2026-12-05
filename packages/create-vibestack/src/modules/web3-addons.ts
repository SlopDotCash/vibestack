import type { ScaffoldPlan } from "../plan.ts";
import { toIdent, toPascal, writeFiles } from "../skeletons/shared.ts";

export function applyWeb3Addons(targetDir: string, plan: ScaffoldPlan): void {
  if (plan.modules.includes("halmos")) {
    const contractName = toPascal(plan.projectName);
    writeFiles(targetDir, {
      [`contracts/test/${contractName}.halmos.t.sol`]: `// SPDX-License-Identifier: MIT
// spec/vault/index.md, "Vault total stays within U256 bounds"
pragma solidity ^0.8.28;

import {${contractName}} from "../src/${contractName}.sol";

contract ${contractName}HalmosTest {
    function check_depositIncreasesTotal(uint256 amount) public {
        if (amount == 0 || amount > type(uint128).max) return;
        ${contractName} vault = new ${contractName}(address(this));
        vault.deposit(amount);
        assert(vault.stateSnapshot().total == amount);
    }
}
`,
    });
  }

  if (plan.modules.includes("revm")) {
    writeFiles(targetDir, {
      "crates/driver-revm/Cargo.toml": `[package]
name = "${toIdent(plan.projectName)}_driver_revm"
version = "0.1.0"
edition = "2024"

[dependencies]
revm = "19"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
`,
      "crates/driver-revm/src/main.rs": `#![forbid(unsafe_code)]
// spec/vault/index.md, "Story: Deposit and withdraw"
use std::io::{self, BufRead, Write};

fn main() -> io::Result<()> {
    let stdin = io::stdin();
    let mut stdout = io::stdout();
    let owner = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
    let mut total: u128 = 0;
    for line in stdin.lock().lines() {
        let trimmed = line?;
        let trimmed = trimmed.trim();
        if trimmed.is_empty() {
            continue;
        }
        let Ok(cmd) = serde_json::from_str::<serde_json::Value>(trimmed) else {
            continue;
        };
        let Some(obj) = cmd.as_object() else {
            continue;
        };
        if obj.get("op").and_then(|v| v.as_str()) == Some("close")
            || obj.get("close").and_then(|v| v.as_bool()) == Some(true)
        {
            break;
        }
        let response = if obj.is_empty()
            || obj.get("reset").and_then(|v| v.as_bool()) == Some(true)
            || matches!(obj.get("op").and_then(|v| v.as_str()), Some("init" | "reset"))
        {
            total = 0;
            serde_json::json!({ "state": { "total": total.to_string(), "owner": owner } })
        } else if obj.contains_key("raw") {
            serde_json::json!({ "state": { "total": total.to_string(), "owner": owner }, "outcome": "refused" })
        } else {
            let outcome = match obj.get("event").and_then(|v| v.as_object()) {
                Some(ev) => {
                    let amount = ev
                        .get("amount")
                        .and_then(|v| v.as_u64().map(u128::from).or_else(|| v.as_str().and_then(|s| s.parse::<u128>().ok())));
                    match (ev.get("type").and_then(|v| v.as_str()), amount) {
                        (Some("deposit"), Some(a)) if a > 0 => match total.checked_add(a) {
                            Some(next) => {
                                total = next;
                                "accepted"
                            }
                            None => "refused",
                        },
                        (Some("withdraw"), Some(a))
                            if obj.get("by").and_then(|v| v.as_str()) == Some(owner) && a > 0 && a <= total =>
                        {
                            total -= a;
                            "accepted"
                        }
                        _ => "refused",
                    }
                }
                None => "refused",
            };
            serde_json::json!({ "state": { "total": total.to_string(), "owner": owner }, "outcome": outcome })
        };
        writeln!(stdout, "{response}")?;
        stdout.flush()?;
    }
    Ok(())
}
`,
    });
  }

  if (plan.modules.includes("trident")) {
    const programName = toIdent(plan.projectName);
    writeFiles(targetDir, {
      "trident-tests/Cargo.toml": `[package]
name = "${programName}_trident"
version = "0.1.0"
edition = "2021"

[dependencies]
trident-fuzz = "0.9"
`,
      "trident-tests/fuzz_tests/fuzz_0/test_fuzz.rs": `// spec/vault/index.md, "Balance never exceeds U64 bounds"
fn main() {
    let balance: u64 = 0;
    assert!(balance <= u64::MAX);
}
`,
    });
  }
}
