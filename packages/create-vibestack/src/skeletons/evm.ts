import type { ScaffoldPlan } from "../plan.ts";
import { BASE_TSCONFIG, DEFAULT_GITIGNORE, REACT_VITE_CONFIG, baseCheckWorkflow, json, polyglotRootPackageJson, toPascal, webOwnerEntry, webPackageName, writeFiles } from "./shared.ts";

const EVM_VAULT_SPEC_MD = `# Vault

Bounded-integer EVM vault contract verified against Foundry and Anvil conformance traces.

## Story: Deposit and withdraw

> As a depositor, I want to deposit and withdraw tokens without overflowing \`uint256\` or letting unauthorized accounts drain my balance.

### A vault tracks balances with strictly bounded U256 amounts

\`\`\`rules
Use all of num from "./num".

Kind Address means string.
Record Vault has total of U256, owner of Address.

Value initial of Vault equals { total set to 0, owner set to "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266" }.
Value amountValues equals Set(1, 10).
Value byValues equals Set(initial.owner, "", "a", "b").
\`\`\`

### Anyone can deposit within U256 bounds and only the owner can withdraw

\`\`\`rules
Check canDeposit(v of Vault, amount of U256, by of Address) when
  amount is greater than 0 and v.total plus amount is at most MAX_U256.

Compute deposit(v of Vault, amount of U256, by of Address) returning Vault using
  { copy of v, total set to v.total plus amount }.

Check canWithdraw(v of Vault, amount of U256, by of Address) when
  by is v.owner and amount is greater than 0 and amount is at most v.total.

Compute withdraw(v of Vault, amount of U256, by of Address) returning Vault using
  { copy of v, total set to v.total minus amount }.
\`\`\`

### Vault total stays within U256 bounds

\`\`\`rules
Check alwaysWithinU256(v of Vault) when isU256(v.total).
\`\`\`
`;

const ANVIL_DRIVER_TYPES_AND_BOOTSTRAP = `// spec/vault/index.md, "Story: Deposit and withdraw"
import { spawn, type ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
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
  waitForTransactionReceipt(args: { hash: \`0x\${string}\` }): Promise<{ status: "success" | "reverted"; contractAddress?: \`0x\${string}\` | null }>;
  writeContract(args: {
    gas: bigint;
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
  readonly client: LiveAnvilClient;
  readonly abi: readonly unknown[];
  readonly bytecode: \`0x\${string}\`;
}

const DEFAULT_OWNER = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266" as const;
const MAX_U256 = (1n << 256n) - 1n;
const ETH_TOP_UP = 10n ** 19n;
const DRIVER_DIR = path.dirname(fileURLToPath(import.meta.url));
`;

const ANVIL_DRIVER_RUNTIME = `let anvilChild: ChildProcess | undefined;
let contextPromise: Promise<LiveContext> | undefined;
let snapshotId: \`0x\${string}\` | undefined;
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

function initDriverContext(): Promise<LiveContext> {
  if (contextPromise) return contextPromise;
  contextPromise = (async (): Promise<LiveContext> => {
    const explicitRpc = process.env.ANVIL_RPC_URL?.trim();
    const artifact = loadCompiledArtifact();
    if (!artifact) {
      throw new Error(\`Compiled Foundry artifact is missing at \${ARTIFACT_PATH}. Run \\\`pnpm run contracts:build\\\` first.\`);
    }
    const anvilBin = explicitRpc ? undefined : findAnvilBinary();
    if (!explicitRpc && !anvilBin) {
      throw new Error("anvil binary not found on PATH or ~/.foundry/bin. Install Foundry or set ANVIL_RPC_URL.");
    }
    const [viemMod, chainsMod] = await Promise.all([import("viem"), import("viem/chains")]);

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

    return { client, abi: artifact.abi, bytecode: artifact.bytecode };
  })();
  return contextPromise;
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
  if (typeof raw === "string" && raw.length > 0) {
    const digest = createHash("sha256").update(\`role:\${raw}\`).digest("hex").slice(0, 40);
    return \`0x\${digest}\`;
  }
  return "0x0000000000000000000000000000000000000001";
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
  await ctx.client.impersonateAccount({ address: caller });
  await ctx.client.setBalance({ address: caller, value: ETH_TOP_UP });
  const hash = await ctx.client.writeContract({
    address,
    abi: ctx.abi,
    functionName: fn,
    args: [amount],
    account: caller,
    gas: 1_000_000n,
  });
  const receipt = await ctx.client.waitForTransactionReceipt({ hash });
  const state = await readLiveState(ctx, address);
  return receipt.status === "success" ? { state, outcome: "accepted" } : { state, outcome: "refused" };
}

async function handle(cmd: WireRequest): Promise<Record<string, unknown> | undefined> {
  if (cmd.op === "close" || cmd.close === true) {
    stopAnvil();
    return undefined;
  }
  const ctx = await initDriverContext();
  return handleLive(ctx, cmd);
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
evm_version = "cancun"
optimizer = true
optimizer_runs = 200
extra_output_files = ["abi"]
deny_warnings = true
fs_permissions = [
  { access = "read", path = "./test/counterexamples" },
  { access = "read", path = "./out" },
]

[fuzz]
runs = 256

[invariant]
runs = 256
depth = 32
fail_on_revert = false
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
    "contracts/test/VaultReplayHarness.t.sol": `// SPDX-License-Identifier: MIT
// spec/vault/index.md, "Story: Deposit and withdraw"
pragma solidity ^0.8.28;

import {IVault} from "../src/gen/IVault.sol";
import {${contractName}} from "../src/${contractName}.sol";
import {VaultReplayTest} from "./gen/VaultReplay.t.sol";

contract VaultReplayHarness is VaultReplayTest {
    function _deployReplayTarget() internal override returns (IVault) {
        return new ${contractName}(0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266);
    }
}
`,
    [`contracts/test/${contractName}.t.sol`]: `// SPDX-License-Identifier: MIT
// spec/vault/index.md, "Story: Deposit and withdraw"
pragma solidity ^0.8.28;

import {IVault} from "../src/gen/IVault.sol";
import {${contractName}} from "../src/${contractName}.sol";
import {VaultConformanceBase} from "./gen/VaultConformanceBase.t.sol";

contract ${contractName}Test is VaultConformanceBase {
    address internal constant DEFAULT_OWNER = 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266;

    function deployTarget() internal override returns (IVault) {
        return new ${contractName}(DEFAULT_OWNER);
    }

    function encodeSender(string memory role) internal pure override returns (address) {
        bytes32 roleHash = keccak256(bytes(role));
        if (
            roleHash == keccak256(bytes("0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"))
                || roleHash == keccak256(bytes("owner"))
        ) {
            return DEFAULT_OWNER;
        }
        return address(uint160(uint256(roleHash)));
    }

    function test_depositAndWithdraw() public {
        vm.prank(DEFAULT_OWNER);
        target.deposit(10);
        assertEq(target.stateSnapshot().total, 10);

        address attacker = encodeSender("attacker");
        vm.prank(attacker);
        vm.expectRevert(abi.encodeWithSelector(IVault.CanWithdraw.selector, 4, attacker));
        target.withdraw(4);

        vm.prank(DEFAULT_OWNER);
        target.withdraw(4);
        assertEq(target.stateSnapshot().total, 6);
    }
}
`,
    "contracts/test/drivers/vault.driver.ts": buildAnvilDriverTs(contractName),
  };
}

// Template identifiers and file stems must remain distinct even on case-insensitive filesystems.
const reservedContractNames = new Set([
  "deployscript",
  "iscriptvm",
  "ivault",
  "vaultconformancebase",
  "vaultreplay",
  "vaultreplayharness",
  "vaultreplaytest",
]);

export function scaffoldEvm(plan: ScaffoldPlan): void {
  const candidate = toPascal(plan.projectName);
  const contractName = reservedContractNames.has(candidate.toLowerCase()) ? `${candidate}Contract` : candidate;

  writeFiles(plan.targetDir, {
    ".gitignore": `${DEFAULT_GITIGNORE}contracts/out/\ncontracts/cache/\ncontracts/broadcast/\ncontracts/lib/forge-std/\n`,
    ".nvmrc": "26.13.0\n",
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: true,
      ignoreScripts: true,
      evm: { contractsDir: "contracts" },
      beforeCheck: ["pnpm run contracts:prepare"],
      extraSpecCachePaths: ["contracts/.spec-cache", "contracts/cache", "apps/*/.spec-cache"],
    }),
    "pnpm-workspace.yaml": "packages:\n  - apps/web\n",
    "tsconfig.json": BASE_TSCONFIG,
    "vibestack.json": json({
      defaults: { lang: "ts", runtime: "plain" },
      spec: {
        owners: {
          vault: {
            dir: "contracts",
            lang: "solidity",
            verify: "none",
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
        "@types/node": "^26.6.6",
        viem: "^2.23.0",
      },
      {
        "contracts:build": "forge build --root contracts",
        "contracts:prepare": "pnpm gen && pnpm run contracts:build && pnpm --dir apps/web run gen:wagmi",
        "contracts:deploy:dry-run": "forge script contracts/script/Deploy.s.sol --root contracts --offline",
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
        vite: "8.3.8",
        vitest: "5.1.0",
      },
    }),
    "apps/web/wagmi.config.ts": `import { defineConfig } from "@wagmi/cli";
import { foundry } from "@wagmi/cli/plugins";

export default defineConfig({
  out: "src/gen/wagmi.ts",
  plugins: [foundry({ project: "../../contracts", exclude: ["build-info/**"], forge: { build: false, rebuild: false } })],
});
`,
    "apps/web/tsconfig.json": json({
      extends: "../../tsconfig.json",
      include: ["src", "test", "wagmi.config.ts"],
    }),
    "apps/web/vite.config.ts": REACT_VITE_CONFIG,
    "apps/web/test/vault.test.tsx": `// spec/vault/index.md, "Story: Deposit and withdraw"
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { App } from "../src/App.tsx";
import { iVaultAbi } from "../src/gen/wagmi.ts";

test("the vault shell identifies the app and its interface exposes both operations", () => {
  const page = renderToStaticMarkup(<App />);
  expect(page).toContain("<h1>${plan.projectName}</h1>");
  expect(page).toContain('data-story="spec/vault/index.md, &quot;Story: Deposit and withdraw&quot;">Inspect vault interface</button>');
  expect(page).toContain("<code>deposit(uint256)</code>");
  expect(page).toContain("<code>withdraw(uint256)</code>");
  const operations = iVaultAbi.filter((item) => item.type === "function").map((item) => item.name);
  expect(operations).toEqual(expect.arrayContaining(["deposit", "withdraw"]));
});
`,
    "apps/web/index.html": `<!doctype html>\n<html lang="en"><head><meta charset="UTF-8" /><title>${plan.projectName}</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>\n`,
    "apps/web/src/App.tsx": `// spec/vault/index.md, "Story: Deposit and withdraw"
import { iVaultAbi } from "./gen/wagmi.ts";

export function App() {
  const methods = iVaultAbi.filter((item) => item.type === "function");
  return (
    <main>
      <h1>${plan.projectName}</h1>
      <p>Inspect the generated vault interface. No wallet is connected.</p>
      <button type="button" popoverTarget="vault-interface" data-story='spec/vault/index.md, "Story: Deposit and withdraw"'>
        Inspect vault interface
      </button>
      <section popover="auto" id="vault-interface" aria-label="Vault contract interface">
        <ul>
          {methods.map((method) => (
            <li key={method.name}><code>{method.name}({method.inputs.map((input) => input.type).join(", ")})</code></li>
          ))}
        </ul>
      </section>
    </main>
  );
}
`,
    "apps/web/src/main.tsx": `import { StrictMode } from "react";\nimport { createRoot } from "react-dom/client";\nimport { App } from "./App.tsx";\nconst container = document.getElementById("root");\nif (!container) throw new Error("index.html has no #root");\ncreateRoot(container).render(<StrictMode><App /></StrictMode>);\n`,
    "README.md": `# ${plan.projectName}\n\nMode-2 EVM / Foundry Vibestack workspace (\`contracts/\` + \`apps/web/\`).\n`,
  });
}
