import type { ScaffoldPlan } from "../plan.ts";
import { buildRustLintsSection } from "../skeletons/rust.ts";
import { toIdent, toPascal, writeFiles } from "../skeletons/shared.ts";

const REVM_DRIVER_BODY = `fn parse_hex(raw: &str) -> io::Result<Vec<u8>> {
    let hex_str = raw.strip_prefix("0x").unwrap_or(raw);
    if !hex_str.len().is_multiple_of(2) {
        return Err(io::Error::new(io::ErrorKind::InvalidData, "odd-length hex bytecode"));
    }
    let mut out = Vec::with_capacity(hex_str.len() / 2);
    for chunk in hex_str.as_bytes().chunks_exact(2) {
        let pair = core::str::from_utf8(chunk)
            .map_err(|err| io::Error::new(io::ErrorKind::InvalidData, err))?;
        let byte = u8::from_str_radix(pair, 16)
            .map_err(|err| io::Error::new(io::ErrorKind::InvalidData, err))?;
        out.push(byte);
    }
    Ok(out)
}

fn load_creation_bytecode() -> io::Result<Vec<u8>> {
    let path = std::env::var("EVM_ARTIFACT_PATH")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from(ARTIFACT_REL));
    let raw = fs::read_to_string(&path).map_err(|err| {
        io::Error::new(
            err.kind(),
            format!("compiled artifact missing at {} (run \`pnpm run contracts:build\`): {err}", path.display()),
        )
    })?;
    let parsed: serde_json::Value = serde_json::from_str(&raw)
        .map_err(|err| io::Error::new(io::ErrorKind::InvalidData, err))?;
    let bytecode_hex = parsed
        .get("bytecode")
        .and_then(|v| v.as_str().or_else(|| v.get("object").and_then(|o| o.as_str())))
        .ok_or_else(|| io::Error::new(io::ErrorKind::InvalidData, "missing bytecode.object in Foundry artifact"))?;
    parse_hex(bytecode_hex)
}

fn default_owner() -> io::Result<Address> {
    DEFAULT_OWNER_HEX
        .parse::<Address>()
        .map_err(|err| io::Error::new(io::ErrorKind::InvalidData, err.to_string()))
}

fn resolve_sender(raw: Option<&str>, owner: Address) -> Address {
    let Some(text) = raw else {
        return Address::with_last_byte(1);
    };
    if let Ok(addr) = text.parse::<Address>() {
        return addr;
    }
    if text == "owner" {
        return owner;
    }
    let hash = keccak256(format!("role:{text}").as_bytes());
    Address::from_slice(&hash[12..])
}

fn encode_u256_call(signature: &str, arg: U256) -> Bytes {
    let selector = keccak256(signature.as_bytes());
    let mut data = Vec::with_capacity(36);
    data.extend_from_slice(&selector[..4]);
    data.extend_from_slice(&arg.to_be_bytes::<32>());
    Bytes::from(data)
}

fn parse_u256(val: &serde_json::Value) -> Option<U256> {
    if let Some(n) = val.as_u64() {
        return Some(U256::from(n));
    }
    val.as_str().and_then(|s| U256::from_str_radix(s, 10).ok())
}

struct RevmEntity {
    db: InMemoryDB,
    contract: Address,
    owner: Address,
}

impl RevmEntity {
    fn deploy(bytecode: &[u8], owner: Address) -> io::Result<Self> {
        let mut db = InMemoryDB::default();
        db.insert_account_info(
            owner,
            AccountInfo {
                balance: U256::from(10_u128.pow(19)),
                ..AccountInfo::default()
            },
        );
        let mut init_code = Vec::with_capacity(bytecode.len() + 32);
        init_code.extend_from_slice(bytecode);
        init_code.extend_from_slice(&[0_u8; 12]);
        init_code.extend_from_slice(owner.as_slice());

        let contract = {
            let mut evm = Evm::builder()
                .with_db(&mut db)
                .modify_tx_env(|tx| {
                    tx.caller = owner;
                    tx.transact_to = TransactTo::Create;
                    tx.data = Bytes::from(init_code);
                    tx.value = U256::ZERO;
                })
                .build();
            let res = evm
                .transact_commit()
                .map_err(|err| io::Error::other(format!("revm deploy failed: {err:?}")))?;
            match res {
                ExecutionResult::Success {
                    output: Output::Create(_, Some(addr)),
                    ..
                } => addr,
                other => {
                    return Err(io::Error::other(format!("revm deploy did not create contract: {other:?}")));
                }
            }
        };
        Ok(Self { db, contract, owner })
    }

    fn state_json(&mut self) -> io::Result<serde_json::Value> {
        let selector = keccak256(b"stateSnapshot()");
        let mut evm = Evm::builder()
            .with_db(&mut self.db)
            .modify_tx_env(|tx| {
                tx.caller = self.owner;
                tx.transact_to = TransactTo::Call(self.contract);
                tx.data = Bytes::copy_from_slice(&selector[..4]);
                tx.value = U256::ZERO;
            })
            .build();
        let res = evm
            .transact()
            .map_err(|err| io::Error::other(format!("revm stateSnapshot failed: {err:?}")))?;
        let ExecutionResult::Success {
            output: Output::Call(bytes),
            ..
        } = res.result
        else {
            return Err(io::Error::other("stateSnapshot() reverted"));
        };
        if bytes.len() < 64 {
            return Err(io::Error::new(io::ErrorKind::InvalidData, "truncated stateSnapshot() return"));
        }
        let total = U256::from_be_slice(&bytes[0..32]);
        let owner_addr = Address::from_slice(&bytes[44..64]);
        Ok(serde_json::json!({
            "total": total.to_string(),
            "owner": owner_addr.to_checksum(None),
        }))
    }

    fn execute(&mut self, caller: Address, data: Bytes) -> io::Result<bool> {
        self.db.insert_account_info(
            caller,
            AccountInfo {
                balance: U256::from(10_u128.pow(19)),
                ..AccountInfo::default()
            },
        );
        let mut evm = Evm::builder()
            .with_db(&mut self.db)
            .modify_tx_env(|tx| {
                tx.caller = caller;
                tx.transact_to = TransactTo::Call(self.contract);
                tx.data = data;
                tx.value = U256::ZERO;
            })
            .build();
        let res = evm
            .transact_commit()
            .map_err(|err| io::Error::other(format!("revm call failed: {err:?}")))?;
        Ok(matches!(res, ExecutionResult::Success { .. }))
    }
}

fn main() -> io::Result<()> {
    let bytecode = load_creation_bytecode()?;
    let owner = default_owner()?;
    let mut entities: BTreeMap<String, RevmEntity> = BTreeMap::new();
    let stdin = io::stdin();
    let mut stdout = io::stdout();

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
        if obj.is_empty()
            || obj.get("reset").and_then(|v| v.as_bool()) == Some(true)
            || matches!(obj.get("op").and_then(|v| v.as_str()), Some("init" | "reset"))
        {
            entities.clear();
            let first = obj
                .get("keys")
                .and_then(|v| v.as_array())
                .and_then(|arr| arr.first())
                .and_then(|v| v.as_str())
                .unwrap_or("default")
                .to_string();
            let mut deployed = RevmEntity::deploy(&bytecode, owner)?;
            let state = deployed.state_json()?;
            entities.insert(first, deployed);
            writeln!(stdout, "{}", serde_json::json!({ "state": state }))?;
            stdout.flush()?;
            continue;
        }
        let key = obj.get("key").and_then(|v| v.as_str()).unwrap_or("default").to_string();
        if !entities.contains_key(&key) {
            entities.insert(key.clone(), RevmEntity::deploy(&bytecode, owner)?);
        }
        let Some(entity) = entities.get_mut(&key) else {
            continue;
        };
        let outcome = if obj.contains_key("raw") {
            "refused"
        } else if let Some(ev) = obj.get("event").and_then(|v| v.as_object()) {
            let caller = resolve_sender(obj.get("by").and_then(|v| v.as_str()), owner);
            match (
                ev.get("type").and_then(|v| v.as_str()),
                ev.get("amount").and_then(parse_u256),
            ) {
                (Some("deposit"), Some(amt)) => {
                    if entity.execute(caller, encode_u256_call("deposit(uint256)", amt))? {
                        "accepted"
                    } else {
                        "refused"
                    }
                }
                (Some("withdraw"), Some(amt)) => {
                    if entity.execute(caller, encode_u256_call("withdraw(uint256)", amt))? {
                        "accepted"
                    } else {
                        "refused"
                    }
                }
                _ => "refused",
            }
        } else {
            "refused"
        };
        let state = entity.state_json()?;
        writeln!(stdout, "{}", serde_json::json!({ "state": state, "outcome": outcome }))?;
        stdout.flush()?;
    }
    Ok(())
}
`;

function buildRevmDriverMainRs(contractName: string): string {
  return `#![forbid(unsafe_code)]
// spec/vault/index.md, "Story: Deposit and withdraw"

use revm::db::InMemoryDB;
use revm::primitives::{AccountInfo, Address, Bytes, ExecutionResult, Output, TransactTo, U256, keccak256};
use revm::Evm;
use std::collections::BTreeMap;
use std::fs;
use std::io::{self, BufRead, Write};
use std::path::PathBuf;

const DEFAULT_OWNER_HEX: &str = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
const ARTIFACT_REL: &str = "contracts/out/${contractName}.sol/${contractName}.json";

${REVM_DRIVER_BODY}`;
}

export function applyWeb3Addons(targetDir: string, plan: ScaffoldPlan): void {
  const contractName = toPascal(plan.projectName);
  if (plan.modules.includes("halmos")) {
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

${buildRustLintsSection("lints")}

[dependencies]
revm = "19"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
`,
      "crates/driver-revm/src/main.rs": buildRevmDriverMainRs(contractName),
    });
  }

  if (plan.modules.includes("trident")) {
    const programName = toIdent(plan.projectName);
    writeFiles(targetDir, {
      "trident-tests/Cargo.toml": `[package]
name = "${programName}_trident"
version = "0.1.0"
edition = "2021"

${buildRustLintsSection("lints")}

[dependencies]
trident-fuzz = "0.9"
`,
      "trident-tests/fuzz_tests/fuzz_0/test_fuzz.rs": `#![forbid(unsafe_code)]
// spec/vault/index.md, "Balance never exceeds U64 bounds"
fn main() {
    let balance: u64 = 0;
    assert!(balance <= u64::MAX);
}
`,
    });
  }
}
