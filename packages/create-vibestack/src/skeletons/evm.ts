import type { ScaffoldPlan } from "../plan.ts";
import { BASE_TSCONFIG, DEFAULT_GITIGNORE, baseCheckWorkflow, json, polyglotRootPackageJson, toPascal, webOwnerEntry, webPackageName, writeFiles } from "./shared.ts";

const EVM_VAULT_SPEC_MD = `# Vault

Bounded-integer EVM vault contract verified against Foundry and Anvil conformance traces.

## Story: Deposit and withdraw

> As a depositor, I want to deposit and withdraw tokens without overflowing \`uint256\` or letting unauthorized accounts drain my balance.

### A vault tracks balances with strictly bounded U256 amounts

\`\`\`quint
import num.* from "./num"

type Address = str
type Vault = { total: U256, owner: Address }

pure val initial: Vault = { total: 0, owner: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266" }
pure val amountValues = Set(1, 10)
\`\`\`

### Anyone can deposit within U256 bounds and only the owner can withdraw

\`\`\`quint
pure def canDeposit(v: Vault, amount: U256, by: Address): bool =
  amount > 0 and v.total + amount <= MAX_U256

pure def deposit(v: Vault, amount: U256, by: Address): Vault =
  { ...v, total: v.total + amount }

pure def canWithdraw(v: Vault, amount: U256, by: Address): bool =
  by == v.owner and amount > 0 and amount <= v.total

pure def withdraw(v: Vault, amount: U256, by: Address): Vault =
  { ...v, total: v.total - amount }
\`\`\`

### Vault total stays within U256 bounds

\`\`\`quint
pure def alwaysWithinU256(v: Vault): bool = isU256(v.total)
\`\`\`
`;

const ANVIL_DRIVER_TYPES_AND_BOOTSTRAP = `// spec/vault/index.md, "Story: Deposit and withdraw"
import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

interface VaultState {
  total: string;
  owner: string;
}

interface WireRequest {
  readonly op?: string;
  readonly reset?: boolean;
  readonly close?: boolean;
  readonly keys?: readonly string[];
  readonly key?: string;
  readonly event?: { readonly type?: string; readonly amount?: string | number };
  readonly raw?: unknown;
  readonly by?: unknown;
}

interface CompiledArtifact {
  readonly abi: readonly unknown[];
  readonly bytecode: { readonly object: string } | string;
}

interface LiveAnvilClient {
  snapshot(): Promise<\`0x\${string}\`>;
  revert(args: { id: \`0x\${string}\` }): Promise<void>;
  impersonateAccount(args: { address: \`0x\${string}\` }): Promise<void>;
  setBalance(args: { address: \`0x\${string}\`; value: bigint }): Promise<void>;
  deployContract(args: {
    abi: readonly unknown[];
    bytecode: \`0x\${string}\`;
    args: readonly unknown[];
    account: \`0x\${string}\`;
  }): Promise<\`0x\${string}\`>;
  waitForTransactionReceipt(args: { hash: \`0x\${string}\` }): Promise<{ contractAddress?: \`0x\${string}\` | null }>;
  writeContract(args: {
    address: \`0x\${string}\`;
    abi: readonly unknown[];
    functionName: string;
    args: readonly unknown[];
    account: \`0x\${string}\`;
  }): Promise<\`0x\${string}\`>;
  readContract(args: {
    address: \`0x\${string}\`;
    abi: readonly unknown[];
    functionName: string;
  }): Promise<{ readonly total: bigint; readonly owner: string }>;
}

interface LiveContext {
  readonly mode: "live";
  readonly client: LiveAnvilClient;
  readonly abi: readonly unknown[];
  readonly bytecode: \`0x\${string}\`;
}

interface OfflineContext {
  readonly mode: "offline";
}

type DriverContext = LiveContext | OfflineContext;

const DEFAULT_OWNER = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266" as const;
const MAX_U256 = (1n << 256n) - 1n;
const ETH_TOP_UP = 10n ** 19n;
const DRIVER_DIR = path.dirname(fileURLToPath(import.meta.url));
`;

const ANVIL_DRIVER_RUNTIME = `let anvilChild: ChildProcess | undefined;
let contextPromise: Promise<DriverContext> | undefined;
let snapshotId: \`0x\${string}\` | undefined;
const offlineEntities = new Map<string, VaultState>();
const liveContracts = new Map<string, \`0x\${string}\`>();

function stopAnvil(): void {
  if (anvilChild && !anvilChild.killed) {
    anvilChild.kill("SIGTERM");
  }
  anvilChild = undefined;
}

process.once("exit", stopAnvil);
process.once("SIGINT", () => {
  stopAnvil();
  process.exit(0);
});
process.once("SIGTERM", () => {
  stopAnvil();
  process.exit(0);
});

function findAnvilBinary(): string | undefined {
  const candidates = [
    ...(process.env.PATH ?? "").split(path.delimiter).filter(Boolean).map((d) => path.join(d, "anvil")),
    path.join(os.homedir(), ".foundry", "bin", "anvil"),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate));
}

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr !== null ? addr.port : 0;
      server.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

async function waitForPort(port: number, timeoutMs = 10_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const ok = await new Promise<boolean>((resolve) => {
      const socket = net.connect({ host: "127.0.0.1", port });
      socket.once("connect", () => {
        socket.destroy();
        resolve(true);
      });
      socket.once("error", () => {
        socket.destroy();
        resolve(false);
      });
    });
    if (ok) return;
    await new Promise((r) => setTimeout(r, 50));
  }
  throw new Error(\`Timed out waiting for ephemeral anvil on 127.0.0.1:\${port}\`);
}

function loadCompiledArtifact(): { readonly abi: readonly unknown[]; readonly bytecode: \`0x\${string}\` } | undefined {
  if (!fs.existsSync(ARTIFACT_PATH)) return undefined;
  const raw = JSON.parse(fs.readFileSync(ARTIFACT_PATH, "utf8")) as CompiledArtifact;
  const obj = typeof raw.bytecode === "string" ? raw.bytecode : raw.bytecode?.object;
  if (!Array.isArray(raw.abi) || typeof obj !== "string" || obj.length === 0) return undefined;
  const bytecode = (obj.startsWith("0x") ? obj : \`0x\${obj}\`) as \`0x\${string}\`;
  return { abi: raw.abi, bytecode };
}

function initDriverContext(): Promise<DriverContext> {
  if (contextPromise) return contextPromise;
  contextPromise = (async (): Promise<DriverContext> => {
    const explicitRpc = process.env.ANVIL_RPC_URL?.trim();
    const artifact = loadCompiledArtifact();
    if (explicitRpc && !artifact) {
      throw new Error(\`ANVIL_RPC_URL is set, but compiled artifact is missing at \${ARTIFACT_PATH}. Run \`forge build\` first.\`);
    }
    const anvilBin = explicitRpc ? undefined : findAnvilBinary();
    if (!explicitRpc && (!artifact || !anvilBin)) {
      process.stderr.write("[vault.driver] offline fallback (anvil or compiled artifact unavailable)\\n");
      return { mode: "offline" };
    }
    let viemMod: typeof import("viem");
    let chainsMod: typeof import("viem/chains");
    try {
      [viemMod, chainsMod] = await Promise.all([import("viem"), import("viem/chains")]);
    } catch (error) {
      if (explicitRpc) {
        throw new Error(\`ANVIL_RPC_URL is set, but viem could not be loaded: \${String(error)}\`);
      }
      process.stderr.write("[vault.driver] offline fallback (viem unavailable)\\n");
      return { mode: "offline" };
    }

    let rpcUrl = explicitRpc;
    if (!rpcUrl && anvilBin) {
      const port = await getFreePort();
      anvilChild = spawn(anvilBin, ["--host", "127.0.0.1", "--port", String(port), "--silent"], {
        stdio: "ignore",
      });
      await waitForPort(port);
      rpcUrl = \`http://127.0.0.1:\${port}\`;
    }

    const client = viemMod.createTestClient({
      chain: chainsMod.foundry,
      mode: "anvil",
      transport: viemMod.http(rpcUrl!),
    }).extend(viemMod.publicActions).extend(viemMod.walletActions) as unknown as LiveAnvilClient;

    return { mode: "live", client, abi: artifact!.abi, bytecode: artifact!.bytecode };
  })();
  return contextPromise;
}

function initialState(): VaultState {
  return { total: "0", owner: DEFAULT_OWNER };
}

function offlineEntity(key: string): VaultState {
  let state = offlineEntities.get(key);
  if (!state) {
    state = initialState();
    offlineEntities.set(key, state);
  }
  return state;
}

function parseAmount(raw: unknown): bigint | undefined {
  if (typeof raw === "number" && Number.isSafeInteger(raw) && raw >= 0) return BigInt(raw);
  if (typeof raw === "string" && /^\\d+$/.test(raw)) {
    const val = BigInt(raw);
    return val <= MAX_U256 ? val : undefined;
  }
  return undefined;
}

function asAddress(raw: unknown): \`0x\${string}\` {
  if (typeof raw === "string" && /^0x[0-9a-fA-F]{40}$/.test(raw)) {
    return raw as \`0x\${string}\`;
  }
  return DEFAULT_OWNER;
}

async function ensureLiveContract(ctx: LiveContext, key: string): Promise<\`0x\${string}\`> {
  const existing = liveContracts.get(key);
  if (existing) return existing;
  await ctx.client.impersonateAccount({ address: DEFAULT_OWNER });
  await ctx.client.setBalance({ address: DEFAULT_OWNER, value: ETH_TOP_UP });
  const hash = await ctx.client.deployContract({
    abi: ctx.abi,
    bytecode: ctx.bytecode,
    args: [DEFAULT_OWNER],
    account: DEFAULT_OWNER,
  });
  const receipt = await ctx.client.waitForTransactionReceipt({ hash });
  if (!receipt.contractAddress) {
    throw new Error(\`Failed to deploy \${CONTRACT_NAME} on Anvil\`);
  }
  liveContracts.set(key, receipt.contractAddress);
  return receipt.contractAddress;
}

async function readLiveState(ctx: LiveContext, address: \`0x\${string}\`): Promise<VaultState> {
  const snap = await ctx.client.readContract({
    address,
    abi: ctx.abi,
    functionName: "stateSnapshot",
  });
  return { total: snap.total.toString(), owner: snap.owner };
}

async function handleLive(ctx: LiveContext, cmd: WireRequest): Promise<Record<string, unknown>> {
  if (Object.keys(cmd).length === 0 || cmd.reset === true || cmd.op === "init" || cmd.op === "reset") {
    if (snapshotId) {
      await ctx.client.revert({ id: snapshotId });
    }
    snapshotId = await ctx.client.snapshot();
    liveContracts.clear();
    const first = cmd.keys?.[0] ?? "default";
    const address = await ensureLiveContract(ctx, first);
    return { state: await readLiveState(ctx, address) };
  }
  const key = typeof cmd.key === "string" ? cmd.key : "default";
  const address = await ensureLiveContract(ctx, key);
  if ("raw" in cmd || !("event" in cmd) || !cmd.event || typeof cmd.event !== "object") {
    return { state: await readLiveState(ctx, address), outcome: "refused" };
  }
  const amount = parseAmount(cmd.event.amount);
  const fn = cmd.event.type === "deposit" || cmd.event.type === "withdraw" ? cmd.event.type : undefined;
  if (!fn || amount === undefined) {
    return { state: await readLiveState(ctx, address), outcome: "refused" };
  }
  const caller = asAddress(cmd.by);
  try {
    await ctx.client.impersonateAccount({ address: caller });
    await ctx.client.setBalance({ address: caller, value: ETH_TOP_UP });
    const hash = await ctx.client.writeContract({
      address,
      abi: ctx.abi,
      functionName: fn,
      args: [amount],
      account: caller,
    });
    await ctx.client.waitForTransactionReceipt({ hash });
    return { state: await readLiveState(ctx, address), outcome: "accepted" };
  } catch {
    return { state: await readLiveState(ctx, address), outcome: "refused" };
  }
}

function handleOffline(cmd: WireRequest): Record<string, unknown> {
  if (Object.keys(cmd).length === 0 || cmd.reset === true || cmd.op === "init" || cmd.op === "reset") {
    offlineEntities.clear();
    const first = cmd.keys?.[0] ?? "default";
    return { state: offlineEntity(first) };
  }
  const key = typeof cmd.key === "string" ? cmd.key : "default";
  const current = offlineEntity(key);
  if ("raw" in cmd) {
    return { state: current, outcome: "refused" };
  }
  if ("event" in cmd && cmd.event && typeof cmd.event === "object") {
    const amount = parseAmount(cmd.event.amount);
    const total = BigInt(current.total);
    if (cmd.event.type === "deposit" && amount !== undefined && amount > 0n && total + amount <= MAX_U256) {
      const next: VaultState = { ...current, total: (total + amount).toString() };
      offlineEntities.set(key, next);
      return { state: next, outcome: "accepted" };
    }
    if (
      cmd.event.type === "withdraw"
      && typeof cmd.by === "string"
      && cmd.by === current.owner
      && amount !== undefined
      && amount > 0n
      && amount <= total
    ) {
      const next: VaultState = { ...current, total: (total - amount).toString() };
      offlineEntities.set(key, next);
      return { state: next, outcome: "accepted" };
    }
    return { state: current, outcome: "refused" };
  }
  return { state: current, outcome: "refused" };
}

async function handle(cmd: WireRequest): Promise<Record<string, unknown> | undefined> {
  if (cmd.op === "close" || cmd.close === true) {
    stopAnvil();
    return undefined;
  }
  const ctx = await initDriverContext();
  return ctx.mode === "live" ? handleLive(ctx, cmd) : handleOffline(cmd);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
for await (const line of rl) {
  if (!line.trim()) continue;
  const reply = await handle(JSON.parse(line) as WireRequest);
  if (!reply) break;
  process.stdout.write(\`\${JSON.stringify(reply)}\\n\`);
}
stopAnvil();
`;

function buildAnvilDriverTs(contractName: string): string {
  return `${ANVIL_DRIVER_TYPES_AND_BOOTSTRAP}const CONTRACT_NAME = ${JSON.stringify(contractName)};\nconst ARTIFACT_PATH = path.resolve(DRIVER_DIR, "../../out/${contractName}.sol/${contractName}.json");\n\n${ANVIL_DRIVER_RUNTIME}`;
}

function buildContractFiles(contractName: string): Record<string, string> {
  return {
    "contracts/foundry.toml": `[profile.default]
src = "src"
test = "test"
script = "script"
out = "out"
libs = ["lib"]
solc_version = "0.8.28"
fs_permissions = [
  { access = "read", path = "./test/counterexamples" },
  { access = "read", path = "./out" },
]
`,
    "contracts/remappings.txt": "forge-std/=lib/forge-std/src/\n",
    "contracts/script/Deploy.s.sol": `// SPDX-License-Identifier: MIT
// spec/vault/index.md, "Story: Deposit and withdraw"
pragma solidity ^0.8.28;

import {${contractName}} from "../src/${contractName}.sol";

interface IScriptVm {
    function startBroadcast() external;
    function stopBroadcast() external;
}

contract DeployScript {
    IScriptVm private constant VM = IScriptVm(address(0x7109709ECfa91a80626fF3989D68f67F5b1DD12D));
    address internal constant DEFAULT_OWNER = 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266;

    function run() external returns (${contractName} deployed) {
        VM.startBroadcast();
        deployed = new ${contractName}(DEFAULT_OWNER);
        VM.stopBroadcast();
    }
}
`,
    "contracts/src/gen/IVault.sol": `// SPDX-License-Identifier: MIT
// Generated from spec/vault/index.md; do not edit.
pragma solidity ^0.8.28;

interface IVault {
    error CanDeposit(uint256 amount, address sender);
    error CanWithdraw(uint256 amount, address sender);

    struct StateSnapshot {
        uint256 total;
        address owner;
    }

    function deposit(uint256 amount) external;
    function withdraw(uint256 amount) external;
    function stateSnapshot() external view returns (StateSnapshot memory);
}
`,
    [`contracts/src/${contractName}.sol`]: `// SPDX-License-Identifier: MIT
// spec/vault/index.md, "Story: Deposit and withdraw"
pragma solidity ^0.8.28;

import {IVault} from "./gen/IVault.sol";

contract ${contractName} is IVault {
    uint256 private _total;
    address private immutable _owner;

    constructor(address initialOwner) {
        _owner = initialOwner;
    }

    function deposit(uint256 amount) external override {
        if (amount == 0) revert CanDeposit(amount, msg.sender);
        _total += amount;
    }

    function withdraw(uint256 amount) external override {
        if (msg.sender != _owner || amount == 0 || amount > _total) {
            revert CanWithdraw(amount, msg.sender);
        }
        _total -= amount;
    }

    function stateSnapshot() external view override returns (StateSnapshot memory) {
        return StateSnapshot({total: _total, owner: _owner});
    }
}
`,
    [`contracts/test/${contractName}.t.sol`]: `// SPDX-License-Identifier: MIT
// spec/vault/index.md, "Story: Deposit and withdraw"
pragma solidity ^0.8.28;

import {${contractName}} from "../src/${contractName}.sol";

contract ${contractName}Test {
    function test_depositAndWithdraw() public {
        ${contractName} vault = new ${contractName}(address(this));
        vault.deposit(10);
        assert(vault.stateSnapshot().total == 10);
        vault.withdraw(4);
        assert(vault.stateSnapshot().total == 6);
    }
}
`,
    "contracts/test/drivers/vault.driver.ts": buildAnvilDriverTs(contractName),
  };
}

export function scaffoldEvm(plan: ScaffoldPlan): void {
  const contractName = toPascal(plan.projectName);
  const hasHalmos = plan.modules.includes("halmos");
  const hasRevm = plan.modules.includes("revm");

  writeFiles(plan.targetDir, {
    ".gitignore": `${DEFAULT_GITIGNORE}contracts/out/\ncontracts/cache/\ncontracts/broadcast/\n`,
    ".nvmrc": "26.13.0\n",
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: true,
      ignoreScripts: true,
      evm: { contractsDir: "contracts", halmos: hasHalmos },
      ...(hasRevm ? { rust: { targetDirs: ["crates/driver-revm/target"] } } : {}),
      extraSpecCachePaths: ["contracts/.spec-cache", "contracts/cache", "apps/*/.spec-cache"],
    }),
    "pnpm-workspace.yaml": "packages:\n  - apps/web\n",
    "tsconfig.json": BASE_TSCONFIG,
    "vibestack.json": json({
      defaults: { lang: "solidity", runtime: plan.runtime },
      spec: {
        owners: {
          vault: {
            dir: "contracts",
            lang: "solidity",
            verify: hasHalmos ? "halmos" : "none",
            drivers: {
              vault: "node test/drivers/vault.driver.ts",
            },
          },
          web: webOwnerEntry(plan.runtime),
        },
      },
      studio: {
        dev: `pnpm --filter ${webPackageName(plan)} dev`,
        build: "forge build --root contracts",
      },
    }),
    "package.json": polyglotRootPackageJson(
      plan,
      {
        viem: "^2.23.0",
      },
      {
        "contracts:build": "forge build --root contracts",
        "contracts:deploy:dry-run": "forge script script/Deploy.s.sol --root contracts --offline",
        "contracts:audit": "slither contracts --foundry-ignore-compile --exclude-dependencies --filter-paths 'test/|script/|lib/|src/gen/'",
      },
    ),
    "spec/index.md": "# Product\n\n- [Vault](./vault/)\n",
    "spec/vault/index.md": EVM_VAULT_SPEC_MD,
    ...buildContractFiles(contractName),
    "apps/web/package.json": json({
      name: webPackageName(plan),
      version: "0.1.0",
      private: true,
      type: "module",
      scripts: {
        dev: "vite",
        build: "vite build",
        "gen:wagmi": "wagmi generate",
        typecheck: "tsc --noEmit -p tsconfig.json",
        test: "vitest run",
      },
      dependencies: {
        react: "^19.3.1",
        "react-dom": "^19.3.1",
      },
      devDependencies: {
        "@types/node": "^26.6.6",
        "@types/react": "^19.3.0",
        "@types/react-dom": "^19.3.0",
        "@vitejs/plugin-react": "^6.3.0",
        "@wagmi/cli": "^2.3.0",
        typescript: "^6.0.3",
        vibestack: plan.vibestackVersion,
        vite: "8.3.5",
        vitest: "5.1.0",
      },
    }),
    "apps/web/wagmi.config.ts": `import { defineConfig } from "@wagmi/cli";
import { foundry } from "@wagmi/cli/plugins";

export default defineConfig({
  out: "src/gen/wagmi.ts",
  plugins: [foundry({ project: "../../contracts" })],
});
`,
    "apps/web/tsconfig.json": json({
      extends: "../../tsconfig.json",
      include: ["src", "wagmi.config.ts"],
    }),
    "apps/web/vite.config.ts": `import react from "@vitejs/plugin-react";\nimport { defineConfig } from "vite";\nexport default defineConfig({ plugins: [react()] });\n`,
    "apps/web/index.html": `<!doctype html>\n<html lang="en"><head><meta charset="UTF-8" /><title>${plan.projectName}</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>\n`,
    "apps/web/src/App.tsx": `// spec/vault/index.md, "Story: Deposit and withdraw"\nexport function App() {\n  return <main><h1>${plan.projectName}</h1><p>Foundry + viem + wagmi verified EVM workspace.</p></main>;\n}\n`,
    "apps/web/src/main.tsx": `import { StrictMode } from "react";\nimport { createRoot } from "react-dom/client";\nimport { App } from "./App.tsx";\nconst container = document.getElementById("root");\nif (!container) throw new Error("index.html has no #root");\ncreateRoot(container).render(<StrictMode><App /></StrictMode>);\n`,
    "README.md": `# ${plan.projectName}\n\nMode-2 EVM / Foundry Vibestack workspace (\`contracts/\` + \`apps/web/\`).\n`,
  });
}
