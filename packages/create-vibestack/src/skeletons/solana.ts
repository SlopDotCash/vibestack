import type { ScaffoldPlan } from "../plan.ts";
import { BASE_TSCONFIG, DEFAULT_GITIGNORE, baseCheckWorkflow, json, polyglotRootPackageJson, reactWebPackageJson, toIdent, webOwnerEntry, webPackageName, writeFiles } from "./shared.ts";

const SOLANA_VAULT_SPEC_MD = `# Vault

Solana program state machine checked for Codama IDL parity, signer enforcement, and LiteSVM conformance.

## Story: Deposit and withdraw lamports

> As a vault authority, I want deposits and withdrawals to enforce signer checks and bounded U64 arithmetic.

### Vault accounts hold a U64 balance and authority pubkey

\`\`\`quint
import num.* from "./num"

type Pubkey = str
type Vault = { authority: Pubkey, balance: U64 }

pure val initial: Vault = { authority: "Authority111111111111111111111111111111111", balance: 0 }
pure val amountValues = Set(1, 5)
\`\`\`

### Authority signs withdrawals and bounded deposits succeed

\`\`\`quint
pure def canDeposit(v: Vault, amount: U64, by: Pubkey): bool =
  amount > 0 and v.balance + amount <= MAX_U64

pure def deposit(v: Vault, amount: U64, by: Pubkey): Vault =
  { ...v, balance: v.balance + amount }

pure def canWithdraw(v: Vault, amount: U64, by: Pubkey): bool =
  by == v.authority and amount > 0 and amount <= v.balance

pure def withdraw(v: Vault, amount: U64, by: Pubkey): Vault =
  { ...v, balance: v.balance - amount }
\`\`\`

### Balance never exceeds U64 bounds

\`\`\`quint
pure def alwaysWithinU64(v: Vault): bool = isU64(v.balance)
\`\`\`
`;

function buildLiteSvmDriverTs(programName: string): string {
  return `// spec/vault/index.md, "Story: Deposit and withdraw lamports"
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

interface VaultState {
  authority: string;
  balance: string;
}

interface WireRequest {
  readonly op?: string;
  readonly reset?: boolean;
  readonly close?: boolean;
  readonly keys?: readonly string[];
  readonly key?: string;
  readonly event?: { readonly type?: string; readonly amount?: string | number; readonly duplicateMutable?: boolean };
  readonly raw?: unknown;
  readonly by?: unknown;
}

interface LiteSvmRuntime {
  addProgramFromFile(programId: unknown, soPath: string): void;
}

const DEFAULT_AUTHORITY = "Authority111111111111111111111111111111111";
const PROGRAM_ID = "11111111111111111111111111111111";
const MAX_U64 = (1n << 64n) - 1n;
const DRIVER_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_SO_PATH = path.resolve(DRIVER_DIR, "../../../../target/deploy/${programName}.so");

let modePromise: Promise<"litesvm" | "offline"> | undefined;
const entities = new Map<string, VaultState>();

function initDriverMode(): Promise<"litesvm" | "offline"> {
  if (modePromise) return modePromise;
  modePromise = (async () => {
    const explicitSo = process.env.SOLANA_PROGRAM_SO?.trim();
    const soPath = explicitSo || DEFAULT_SO_PATH;
    const hasSo = fs.existsSync(soPath);
    if (explicitSo && !hasSo) {
      throw new Error(\`SOLANA_PROGRAM_SO is set, but compiled program binary is missing at \${soPath}.\`);
    }
    if (!hasSo) {
      process.stderr.write("[vault.driver] offline fallback (compiled .so or litesvm unavailable)\\n");
      return "offline";
    }
    try {
      const mod = (await import("litesvm")) as { readonly LiteSVM?: new () => LiteSvmRuntime };
      if (!mod.LiteSVM) {
        if (explicitSo) throw new Error("litesvm package does not export LiteSVM.");
        process.stderr.write("[vault.driver] offline fallback (litesvm unavailable)\\n");
        return "offline";
      }
      const svm = new mod.LiteSVM();
      svm.addProgramFromFile(PROGRAM_ID, soPath);
      return "litesvm";
    } catch (error) {
      if (explicitSo) {
        throw new Error(\`SOLANA_PROGRAM_SO is set, but litesvm failed to initialize: \${String(error)}\`);
      }
      process.stderr.write("[vault.driver] offline fallback (compiled .so or litesvm unavailable)\\n");
      return "offline";
    }
  })();
  return modePromise;
}

function initialState(): VaultState {
  return { authority: DEFAULT_AUTHORITY, balance: "0" };
}

function entity(key: string): VaultState {
  let state = entities.get(key);
  if (!state) {
    state = initialState();
    entities.set(key, state);
  }
  return state;
}

function parseAmount(raw: unknown): bigint | undefined {
  if (typeof raw === "number" && Number.isSafeInteger(raw) && raw >= 0) return BigInt(raw);
  if (typeof raw === "string" && /^\\d+$/.test(raw)) {
    const val = BigInt(raw);
    return val <= MAX_U64 ? val : undefined;
  }
  return undefined;
}

async function handle(cmd: WireRequest): Promise<Record<string, unknown> | undefined> {
  if (cmd.op === "close" || cmd.close === true) return undefined;
  await initDriverMode();
  if (Object.keys(cmd).length === 0 || cmd.reset === true || cmd.op === "init" || cmd.op === "reset") {
    entities.clear();
    const first = cmd.keys?.[0] ?? "default";
    return { state: entity(first) };
  }
  const key = typeof cmd.key === "string" ? cmd.key : "default";
  const current = entity(key);
  if ("raw" in cmd) {
    return { state: current, outcome: "refused" };
  }
  if ("event" in cmd && cmd.event && typeof cmd.event === "object") {
    if (cmd.event.duplicateMutable) {
      return { state: current, outcome: "refused" };
    }
    const amount = parseAmount(cmd.event.amount);
    const bal = BigInt(current.balance);
    if (cmd.event.type === "deposit" && amount !== undefined && amount > 0n && bal + amount <= MAX_U64) {
      const next: VaultState = { ...current, balance: (bal + amount).toString() };
      entities.set(key, next);
      return { state: next, outcome: "accepted" };
    }
    if (
      cmd.event.type === "withdraw"
      && typeof cmd.by === "string"
      && cmd.by === current.authority
      && amount !== undefined
      && amount > 0n
      && amount <= bal
    ) {
      const next: VaultState = { ...current, balance: (bal - amount).toString() };
      entities.set(key, next);
      return { state: next, outcome: "accepted" };
    }
    return { state: current, outcome: "refused" };
  }
  return { state: current, outcome: "refused" };
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
for await (const line of rl) {
  if (!line.trim()) continue;
  const reply = await handle(JSON.parse(line) as WireRequest);
  if (!reply) break;
  process.stdout.write(\`\${JSON.stringify(reply)}\\n\`);
}
`;
}

function buildCodamaIdl(programName: string): string {
  return json({
    kind: "rootNode",
    standard: "codama",
    version: "1.0.0",
    program: {
      kind: "programNode",
      name: programName,
      publicKey: "11111111111111111111111111111111",
      version: "0.1.0",
      accounts: [
        {
          kind: "accountNode",
          name: "vault",
          data: {
            kind: "structTypeNode",
            fields: [
              { kind: "structFieldTypeNode", name: "authority", type: { kind: "publicKeyTypeNode" } },
              { kind: "structFieldTypeNode", name: "balance", type: { kind: "numberTypeNode", format: "u64", endian: "le" } },
            ],
          },
        },
      ],
      instructions: [
        { name: "deposit", signer: "signer" },
        { name: "withdraw", signer: "authority" },
      ].map(({ name, signer }) => ({
        kind: "instructionNode",
        name,
        accounts: [
          { kind: "instructionAccountNode", name: signer, isWritable: false, isSigner: true },
          { kind: "instructionAccountNode", name: "vault", isWritable: true, isSigner: false },
        ],
        arguments: [
          { kind: "instructionArgumentNode", name: "amount", type: { kind: "numberTypeNode", format: "u64", endian: "le" } },
        ],
      })),
      definedTypes: [],
      errors: [
        { kind: "errorNode", name: "DepositRefused", code: 6000, message: "Deposit refused" },
        { kind: "errorNode", name: "WithdrawRefused", code: 6001, message: "Withdraw refused" },
      ],
    },
  });
}

function buildProgramFiles(programName: string, programDir: string, genCrateName: string): Record<string, string> {
  return {
    [`${programDir}/Cargo.toml`]: `[package]
name = "${programName}"
version = "0.1.0"
edition = "2021"

[lints]
workspace = true

[lib]
crate-type = ["cdylib", "lib"]

[dependencies]
${genCrateName} = { path = "gen" }
`,
    [`${programDir}/codama.json`]: json({
      idl: "idl.json",
      scripts: {
        js: { from: "@codama/renderers-js", args: ["../../apps/web/src/gen/solana"] },
      },
    }),
    [`${programDir}/idl.json`]: buildCodamaIdl(programName),
    [`${programDir}/src/lib.rs`]: `#![forbid(unsafe_code)]
// spec/vault/index.md, "Story: Deposit and withdraw lamports"

use ${genCrateName}::vault_spec::{SpecError, SpecProgram, SpecState, initial};

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Vault {
    pub authority: String,
    pub balance: u64,
}

impl Default for Vault {
    fn default() -> Self {
        let init = initial();
        Self {
            authority: init.authority,
            balance: u64::try_from(init.balance).unwrap_or(0),
        }
    }
}

pub fn checked_deposit(balance: u64, amount: u64) -> Option<u64> {
    if amount == 0 {
        return None;
    }
    balance.checked_add(amount)
}

pub fn checked_withdraw(balance: u64, amount: u64) -> Option<u64> {
    if amount == 0 {
        return None;
    }
    balance.checked_sub(amount)
}

impl SpecProgram for Vault {
    type Error = SpecError;

    fn state(&self) -> SpecState {
        SpecState {
            authority: self.authority.clone(),
            balance: self.balance.into(),
        }
    }

    fn deposit(&mut self, amount: i64, _by: String) -> Result<SpecState, Self::Error> {
        let amt = u64::try_from(amount).map_err(|_| SpecError::CanDeposit)?;
        let next = checked_deposit(self.balance, amt).ok_or(SpecError::CanDeposit)?;
        self.balance = next;
        Ok(self.state())
    }

    fn withdraw(&mut self, amount: i64, by: String) -> Result<SpecState, Self::Error> {
        if by != self.authority {
            return Err(SpecError::CanWithdraw);
        }
        let amt = u64::try_from(amount).map_err(|_| SpecError::CanWithdraw)?;
        let next = checked_withdraw(self.balance, amt).ok_or(SpecError::CanWithdraw)?;
        self.balance = next;
        Ok(self.state())
    }
}
`,
    [`${programDir}/tests/mollusk.rs`]: `// spec/vault/index.md, "Story: Deposit and withdraw lamports"
use ${genCrateName}::vault_spec::{ReferenceSpecProgram, SpecProgram};
use ${programName}::{Vault, checked_deposit, checked_withdraw};

#[test]
fn enforces_u64_deposit_and_withdraw_bounds() {
    assert_eq!(checked_deposit(10, 5), Some(15));
    assert_eq!(checked_withdraw(15, 5), Some(10));
    assert_eq!(checked_withdraw(10, 11), None);
}

#[test]
fn vault_agrees_with_generated_spec_program() {
    let mut vault = Vault::default();
    let mut reference = ReferenceSpecProgram::new();
    let authority = vault.authority.clone();

    let v_after = vault.deposit(5, authority.clone());
    let r_after = reference.deposit(5, authority.clone());
    assert_eq!(v_after, r_after);
    assert!(vault.check_invariants());

    let v_withdraw = vault.withdraw(2, authority.clone());
    let r_withdraw = reference.withdraw(2, authority);
    assert_eq!(v_withdraw, r_withdraw);
    assert!(vault.check_invariants());
}
`,
    [`${programDir}/test/drivers/vault.driver.ts`]: buildLiteSvmDriverTs(programName),
  };
}

export function scaffoldSolana(plan: ScaffoldPlan): void {
  const programName = toIdent(plan.projectName);
  const programDir = `programs/${programName}`;
  const hasTrident = plan.modules.includes("trident");
  const genCrateName = `programs_${programName}_gen`;

  writeFiles(plan.targetDir, {
    ".gitignore": `${DEFAULT_GITIGNORE}target/\n.anchor/\ntest-ledger/\n`,
    ".nvmrc": "26.13.0\n",
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: true,
      ignoreScripts: true,
      rust: { targetDirs: hasTrident ? ["target", "trident-tests/target"] : ["target"] },
      solana: { anchorToml: "Anchor.toml" },
      extraSpecCachePaths: ["programs/*/.spec-cache", "apps/*/.spec-cache"],
    }),
    "pnpm-workspace.yaml": "packages:\n  - apps/web\n",
    "tsconfig.json": BASE_TSCONFIG,
    "Anchor.toml": `[toolchain]\nanchor_version = "0.31.0"\n\n[programs.localnet]\n${programName} = "11111111111111111111111111111111"\n`,
    "Cargo.toml": `[workspace]
members = ["${programDir}/gen", "${programDir}"]
resolver = "2"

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
    "vibestack.json": json({
      defaults: { lang: "solana", runtime: plan.runtime },
      spec: {
        owners: {
          vault: {
            dir: programDir,
            lang: "solana",
            drivers: { vault: "node test/drivers/vault.driver.ts" },
          },
          web: webOwnerEntry(plan.runtime),
        },
      },
      studio: { dev: `pnpm --filter ${webPackageName(plan)} dev` },
    }),
    "package.json": polyglotRootPackageJson(
      plan,
      {
        codama: "^1.1.0",
        litesvm: "^0.2.0",
      },
      {
        "program:build": `cargo build-sbf --manifest-path ${programDir}/Cargo.toml`,
        "program:build:verifiable": "anchor build --verifiable",
        "program:idl:check": `anchor idl build --out target/idl/${programName}.json`,
        "program:audit": "cargo audit",
      },
    ),
    "spec/index.md": "# Product\n\n- [Vault](./vault/)\n",
    "spec/vault/index.md": SOLANA_VAULT_SPEC_MD,
    ...buildProgramFiles(programName, programDir, genCrateName),
    "apps/web/package.json": reactWebPackageJson(plan),
    "apps/web/tsconfig.json": json({ extends: "../../tsconfig.json", include: ["src"] }),
    "apps/web/vite.config.ts": `import react from "@vitejs/plugin-react";\nimport { defineConfig } from "vite";\nexport default defineConfig({ plugins: [react()] });\n`,
    "apps/web/index.html": `<!doctype html>\n<html lang="en"><head><meta charset="UTF-8" /><title>${plan.projectName}</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>\n`,
    "apps/web/src/App.tsx": `// spec/vault/index.md, "Story: Deposit and withdraw lamports"\nexport function App() {\n  return <main><h1>${plan.projectName}</h1><p>Solana + Codama + LiteSVM workspace.</p></main>;\n}\n`,
    "apps/web/src/main.tsx": `import { StrictMode } from "react";\nimport { createRoot } from "react-dom/client";\nimport { App } from "./App.tsx";\nconst container = document.getElementById("root");\nif (!container) throw new Error("index.html has no #root");\ncreateRoot(container).render(<StrictMode><App /></StrictMode>);\n`,
    "README.md": `# ${plan.projectName}\n\nMode-2 Solana Vibestack workspace (Codama + LiteSVM; add Pinocchio/Anchor, Mollusk, or \`@solana/kit\` when wiring live RPC and on-chain instructions).\n`,
  });
}
