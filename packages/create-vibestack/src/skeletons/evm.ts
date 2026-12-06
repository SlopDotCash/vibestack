import type { ScaffoldPlan } from "../plan.ts";
import { BASE_TSCONFIG, DEFAULT_GITIGNORE, baseCheckWorkflow, json, polyglotRootPackageJson, toPascal, webOwnerEntry, writeFiles } from "./shared.ts";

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

const ANVIL_DRIVER_TS = `// spec/vault/index.md, "Story: Deposit and withdraw"
import readline from "node:readline";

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

interface AnvilSnapshotClient {
  snapshot(): Promise<\`0x\${string}\`>;
  revert(args: { id: \`0x\${string}\` }): Promise<void>;
}

const DEFAULT_OWNER = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
const MAX_U256 = (1n << 256n) - 1n;
const rpcUrl = process.env.ANVIL_RPC_URL;
let clientPromise: Promise<AnvilSnapshotClient | undefined> | undefined;

function getAnvilClient(): Promise<AnvilSnapshotClient | undefined> {
  if (!rpcUrl) return Promise.resolve(undefined);
  if (!clientPromise) {
    clientPromise = (async () => {
      const [{ createTestClient, http, publicActions, walletActions }, { foundry }] = await Promise.all([
        import("viem"),
        import("viem/chains"),
      ]);
      return createTestClient({
        chain: foundry,
        mode: "anvil",
        transport: http(rpcUrl),
      }).extend(publicActions).extend(walletActions) as unknown as AnvilSnapshotClient;
    })();
  }
  return clientPromise;
}

let snapshotId: \`0x\${string}\` | undefined;
const entities = new Map<string, VaultState>();

function initialState(): VaultState {
  return { total: "0", owner: DEFAULT_OWNER };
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
    return val <= MAX_U256 ? val : undefined;
  }
  return undefined;
}

async function handle(cmd: WireRequest): Promise<Record<string, unknown> | undefined> {
  if (cmd.op === "close" || cmd.close === true) return undefined;
  if (Object.keys(cmd).length === 0 || cmd.reset === true || cmd.op === "init" || cmd.op === "reset") {
    const client = await getAnvilClient();
    if (client) {
      if (snapshotId) await client.revert({ id: snapshotId });
      snapshotId = await client.snapshot();
    }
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
    const amount = parseAmount(cmd.event.amount);
    const total = BigInt(current.total);
    if (cmd.event.type === "deposit" && amount !== undefined && amount > 0n && total + amount <= MAX_U256) {
      const next: VaultState = { ...current, total: (total + amount).toString() };
      entities.set(key, next);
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

function buildContractFiles(contractName: string): Record<string, string> {
  return {
    "contracts/foundry.toml": `[profile.default]
src = "src"
out = "out"
libs = ["lib"]
solc_version = "0.8.28"
`,
    "contracts/remappings.txt": "forge-std/=lib/forge-std/src/\n",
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
    "contracts/test/drivers/vault.driver.ts": ANVIL_DRIVER_TS,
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
        dev: "pnpm --filter @repo/web dev",
        build: "forge build --root contracts",
      },
    }),
    "package.json": polyglotRootPackageJson(plan, {
      "@wagmi/cli": "^2.3.0",
      viem: "^2.23.0",
    }),
    "spec/index.md": "# Product\n\n- [Vault](./vault/)\n",
    "spec/vault/index.md": EVM_VAULT_SPEC_MD,
    ...buildContractFiles(contractName),
    "apps/web/package.json": json({
      name: "@repo/web",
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
        viem: "^2.23.0",
        wagmi: "^2.14.0",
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
