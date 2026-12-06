import type { ScaffoldPlan } from "../plan.ts";
import { RUST_DENY_TOML, RUST_TOOLCHAIN_TOML, buildRustWorkspaceCargoHeader } from "./rust.ts";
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
import { createHash } from "node:crypto";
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

interface LiteSvmAccount {
  readonly lamports: number | bigint;
  readonly data: Uint8Array;
  readonly owner: unknown;
  readonly executable: boolean;
  readonly rentEpoch?: number | bigint;
}

interface LiteSvmRuntime {
  addProgramFromFile(programId: unknown, soPath: string): void;
  setAccount(address: unknown, account: LiteSvmAccount): void;
  getAccount(address: unknown): LiteSvmAccount | null | undefined;
  airdrop(address: unknown, lamports: bigint): unknown;
  latestBlockhash(): string;
  sendTransaction(tx: unknown): unknown;
}

interface PublicKeyLike {
  toBytes(): Uint8Array;
  toBase58(): string;
}

interface KeypairLike {
  readonly publicKey: PublicKeyLike;
}

interface Web3Runtime {
  readonly PublicKey: new (value: string | Uint8Array) => PublicKeyLike;
  readonly Keypair: {
    fromSeed(seed: Uint8Array): KeypairLike;
  };
  readonly Transaction: new () => {
    recentBlockhash?: string;
    feePayer?: PublicKeyLike;
    add(ix: unknown): unknown;
    sign(...signers: readonly KeypairLike[]): void;
  };
  readonly TransactionInstruction: new (fields: {
    readonly programId: PublicKeyLike;
    readonly keys: readonly { readonly pubkey: PublicKeyLike; readonly isSigner: boolean; readonly isWritable: boolean }[];
    readonly data: Buffer;
  }) => unknown;
}

interface LiveContext {
  readonly svm: LiteSvmRuntime;
  readonly web3: Web3Runtime;
  readonly programId: PublicKeyLike;
  readonly authorityKeypair: KeypairLike;
  readonly vaults: Map<string, PublicKeyLike>;
}

const DEFAULT_AUTHORITY = "Authority111111111111111111111111111111111";
const PROGRAM_ID = "11111111111111111111111111111111";
const MAX_U64 = (1n << 64n) - 1n;
const VAULT_ACCOUNT_LEN = 40;
const INITIAL_LAMPORTS = 1_000_000_000n;
const DRIVER_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_SO_PATH = path.resolve(DRIVER_DIR, "../../../../target/deploy/${programName}.so");

let liveContext: LiveContext | undefined;

function deriveSeed(label: string): Uint8Array {
  return new Uint8Array(createHash("sha256").update(label).digest().subarray(0, 32));
}

function encodeVaultData(authorityBytes: Uint8Array, balance: bigint): Uint8Array {
  const buf = Buffer.alloc(VAULT_ACCOUNT_LEN);
  Buffer.from(authorityBytes.subarray(0, 32)).copy(buf, 0);
  buf.writeBigUInt64LE(balance, 32);
  return new Uint8Array(buf);
}

function decodeVaultState(account: LiteSvmAccount | null | undefined, fallbackAuthority: string): VaultState {
  if (!account || account.data.length < VAULT_ACCOUNT_LEN) {
    throw new Error("LiteSVM vault account state is missing or truncated.");
  }
  const balance = Buffer.from(account.data).readBigUInt64LE(32);
  return { authority: fallbackAuthority, balance: balance.toString() };
}

function encodeInstructionData(opcode: 0 | 1, amount: bigint): Buffer {
  const buf = Buffer.alloc(9);
  buf.writeUInt8(opcode, 0);
  buf.writeBigUInt64LE(amount, 1);
  return buf;
}

function isFailedTx(result: unknown): boolean {
  if (typeof result !== "object" || result === null) return true;
  if ("err" in result && typeof (result as { err?: unknown }).err === "function") return true;
  return false;
}

async function createLiveContext(): Promise<LiveContext> {
  const soPath = process.env.SOLANA_PROGRAM_SO?.trim() || DEFAULT_SO_PATH;
  if (!fs.existsSync(soPath)) {
    throw new Error(\`Compiled Solana program binary is missing at \${soPath}. Run \\\`pnpm run program:build\\\` or set SOLANA_PROGRAM_SO.\`);
  }
  const [svmMod, web3Mod] = await Promise.all([
    import("litesvm") as Promise<{ readonly LiteSVM?: new () => LiteSvmRuntime }>,
    import("@solana/web3.js") as Promise<Partial<Web3Runtime>>,
  ]);
  if (!svmMod.LiteSVM) {
    throw new Error("litesvm package does not export LiteSVM.");
  }
  if (!web3Mod.PublicKey || !web3Mod.Keypair || !web3Mod.Transaction || !web3Mod.TransactionInstruction) {
    throw new Error("@solana/web3.js is required to submit real transactions to LiteSVM.");
  }
  const web3 = web3Mod as Web3Runtime;
  const svm = new svmMod.LiteSVM();
  const programId = new web3.PublicKey(PROGRAM_ID);
  svm.addProgramFromFile(programId, soPath);
  const authorityKeypair = web3.Keypair.fromSeed(deriveSeed(\`authority:\${DEFAULT_AUTHORITY}\`));
  svm.airdrop(authorityKeypair.publicKey, INITIAL_LAMPORTS);
  return { svm, web3, programId, authorityKeypair, vaults: new Map() };
}

async function ensureContext(): Promise<LiveContext> {
  if (!liveContext) {
    liveContext = await createLiveContext();
  }
  return liveContext;
}

function ensureVaultAccount(ctx: LiveContext, key: string): PublicKeyLike {
  const existing = ctx.vaults.get(key);
  if (existing) return existing;
  const vaultPubkey = ctx.web3.Keypair.fromSeed(deriveSeed(\`vault:\${key}\`)).publicKey;
  ctx.svm.setAccount(vaultPubkey, {
    lamports: Number(INITIAL_LAMPORTS),
    data: encodeVaultData(ctx.authorityKeypair.publicKey.toBytes(), 0n),
    owner: ctx.programId,
    executable: false,
    rentEpoch: 0,
  });
  ctx.vaults.set(key, vaultPubkey);
  return vaultPubkey;
}

function readVaultState(ctx: LiveContext, vaultPubkey: PublicKeyLike): VaultState {
  return decodeVaultState(ctx.svm.getAccount(vaultPubkey), DEFAULT_AUTHORITY);
}

function resolveSigner(ctx: LiveContext, rawBy: unknown): KeypairLike {
  if (rawBy === DEFAULT_AUTHORITY) return ctx.authorityKeypair;
  const label = typeof rawBy === "string" && rawBy.length > 0 ? rawBy : "anonymous";
  const kp = ctx.web3.Keypair.fromSeed(deriveSeed(\`signer:\${label}\`));
  ctx.svm.airdrop(kp.publicKey, INITIAL_LAMPORTS);
  return kp;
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
  if (Object.keys(cmd).length === 0 || cmd.reset === true || cmd.op === "init" || cmd.op === "reset") {
    liveContext = await createLiveContext();
    const first = cmd.keys?.[0] ?? "default";
    const vaultPubkey = ensureVaultAccount(liveContext, first);
    return { state: readVaultState(liveContext, vaultPubkey) };
  }
  const ctx = await ensureContext();
  const key = typeof cmd.key === "string" ? cmd.key : "default";
  const vaultPubkey = ensureVaultAccount(ctx, key);
  if ("raw" in cmd || !("event" in cmd) || !cmd.event || typeof cmd.event !== "object") {
    return { state: readVaultState(ctx, vaultPubkey), outcome: "refused" };
  }
  const amount = parseAmount(cmd.event.amount);
  const opcode = cmd.event.type === "deposit" ? 0 : cmd.event.type === "withdraw" ? 1 : undefined;
  if (opcode === undefined || amount === undefined) {
    return { state: readVaultState(ctx, vaultPubkey), outcome: "refused" };
  }
  const signer = resolveSigner(ctx, cmd.by);
  const accounts = [
    { pubkey: signer.publicKey, isSigner: true, isWritable: false },
    { pubkey: vaultPubkey, isSigner: false, isWritable: true },
  ];
  if (cmd.event.duplicateMutable) {
    accounts.push({ pubkey: vaultPubkey, isSigner: false, isWritable: true });
  }
  const ix = new ctx.web3.TransactionInstruction({
    programId: ctx.programId,
    keys: accounts,
    data: encodeInstructionData(opcode, amount),
  });
  const tx = new ctx.web3.Transaction();
  tx.recentBlockhash = ctx.svm.latestBlockhash();
  tx.feePayer = signer.publicKey;
  tx.add(ix);
  tx.sign(signer);
  const result = ctx.svm.sendTransaction(tx);
  const outcome = isFailedTx(result) ? "refused" : "accepted";
  return { state: readVaultState(ctx, vaultPubkey), outcome };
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

use ${genCrateName}::vault_spec::{Event, SpecError, SpecProgram, SpecState, initial};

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
            balance: init.balance,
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
            balance: self.balance,
        }
    }

    fn apply(&mut self, event: &Event, by: &String) -> Result<(), Self::Error> {
        match *event {
            Event::Deposit { amount } => {
                let next = checked_deposit(self.balance, amount).ok_or(SpecError::CanDeposit)?;
                self.balance = next;
                Ok(())
            }
            Event::Withdraw { amount } => {
                if by.as_str() != self.authority.as_str() {
                    return Err(SpecError::CanWithdraw);
                }
                let next = checked_withdraw(self.balance, amount).ok_or(SpecError::CanWithdraw)?;
                self.balance = next;
                Ok(())
            }
        }
    }
}
`,
    [`${programDir}/tests/mollusk.rs`]: `// spec/vault/index.md, "Story: Deposit and withdraw lamports"
use ${genCrateName}::vault_spec::{Event, ReferenceSpecProgram, SpecError, SpecProgram};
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
    let other = String::from("Other111111111111111111111111111111111111");

    let deposit = Event::Deposit { amount: 5 };
    let before_deposit = vault.state();
    assert_eq!(vault.apply(&deposit, &authority), reference.apply(&deposit, &authority));
    assert_eq!(vault.state(), reference.state());
    assert!(vault.check_transition(&before_deposit));

    let unauthorized = Event::Withdraw { amount: 2 };
    assert_eq!(vault.apply(&unauthorized, &other), Err(SpecError::CanWithdraw));
    assert_eq!(reference.apply(&unauthorized, &other), Err(SpecError::CanWithdraw));

    let withdraw = Event::Withdraw { amount: 2 };
    let before_withdraw = vault.state();
    assert_eq!(vault.apply(&withdraw, &authority), reference.apply(&withdraw, &authority));
    assert_eq!(vault.state(), reference.state());
    assert!(vault.check_transition(&before_withdraw));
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
    "rust-toolchain.toml": RUST_TOOLCHAIN_TOML,
    "deny.toml": RUST_DENY_TOML,
    "Cargo.toml": `${buildRustWorkspaceCargoHeader([`${programDir}/gen`, programDir], "2")}\n`,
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
