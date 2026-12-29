import fs from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { ResolvedOwnerConfig } from "../../config.ts";
import type { Model } from "../../gen.ts";
import { emitSolidityModule } from "../../gen/solidity.ts";
import { readSpecs, type Spec } from "../../parse.ts";
import { check } from "../../pipeline.ts";
import {
  checkWagmiAbiSync,
  forgeTestArgsForMode,
  parseForgeTestJson,
  solidityTarget,
} from "../solidity.ts";
import {
  compileSpecMarkdown,
  compileSpecsWithQuint,
  createTempTracker,
  fixtureCitation,
  makeTestMemory,
  makeTestOwnerConfig,
} from "./_helpers.ts";

const temps = createTempTracker();
const makeTempDir = temps.makeTempDir;

afterAll(() => temps.cleanup());

function makeSolidityOwnerConfig(overrides: Partial<ResolvedOwnerConfig> = {}): ResolvedOwnerConfig {
  return makeTestOwnerConfig("solidity", "forge", "forge", {
    area: "protocol",
    dir: "contracts",
    runtime: "effect",
    ...overrides,
  });
}

const makeMemory = makeTestMemory;

function compileSpecMd(specName: string, specMd: string, relFile = `spec/${specName}.md`): Promise<{ specs: Spec[]; models: Map<string, Model>; model: Model }> {
  return compileSpecMarkdown(makeTempDir, specName, specMd, "vs-sol", relFile);
}

const VAULT_SPEC_MD = `# Vault Protocol

## Types

### Vault types

\`\`\`quint
import num.* from "./num"

type Address = str
type Bytes32 = { digest: str }
type Bytes = List[U8]
type U32 = int
type U8 = int

type VaultMode = Active | Paused

type Position = Empty | Locked({ amount: U256, unlockAt: U64 })

type OutEvent =
  | Deposited({ owner: Address, amount: U256, refId: Bytes32 })
  | Withdrawn({ owner: Address, amount: U256 })

type State = {
  mode: VaultMode,
  totalAssets: U256,
  netFlow: I128,
  feeBps: U32,
  decimals: U8,
  balances: Address -> U256,
  position: Position
}

type StepOut = { state: State, out: List[OutEvent] }
\`\`\`

## Initial state

### Vault starts active and empty

\`\`\`quint
pure val refIdValues: Set[Bytes32] = Set({ digest: "0x01" })
pure val memoValues: Set[Bytes] = Set(List())

pure val initial: State = {
  mode: Active,
  totalAssets: 0,
  netFlow: 0,
  feeBps: 25,
  decimals: 18,
  balances: Map(),
  position: Empty
}
\`\`\`

## Transitions

### Deposit funds

\`\`\`quint
pure def canDeposit(s: State, amount: U256, by: Address): bool =
  s.mode == Active and amount > 0 and by != ""

pure def deposit(s: State, amount: U256, refId: Bytes32, memo: Bytes, by: Address): StepOut = {
  val prior = if (s.balances.keys().contains(by)) s.balances.get(by) else 0
  {
    state: {
      ...s,
      totalAssets: s.totalAssets + amount,
      netFlow: s.netFlow + amount,
      balances: s.balances.put(by, prior + amount)
    },
    out: List(Deposited({ owner: by, amount: amount, refId: refId }))
  }
}
\`\`\`

### Withdraw funds

\`\`\`quint
pure def canWithdraw(s: State, amount: U256, by: Address): bool =
  s.mode == Active and amount > 0 and s.balances.keys().contains(by) and s.balances.get(by) >= amount

pure def withdraw(s: State, amount: U256, by: Address): StepOut = {
  val prior = s.balances.get(by)
  {
    state: {
      ...s,
      totalAssets: s.totalAssets - amount,
      netFlow: s.netFlow - amount,
      balances: s.balances.put(by, prior - amount)
    },
    out: List(Withdrawn({ owner: by, amount: amount }))
  }
}
\`\`\`

## Rules

### Total assets remain non-negative

\`\`\`quint
pure def alwaysNonNegativeAssets(s: State): bool = s.totalAssets >= 0
\`\`\`
`;

const UNBOUNDED_STATE_SPEC_MD = `# Bad Vault

## Types

### State with raw int

\`\`\`quint
type State = { balance: int }
\`\`\`

## Initial state

### Initial

\`\`\`quint
pure val initial: State = { balance: 0 }
\`\`\`

## Transitions

### Bump

\`\`\`quint
pure def bump(s: State): State = { balance: s.balance + 1 }
\`\`\`
`;

const UNBOUNDED_PARAM_SPEC_MD = `# Bad Param

## Types

### Bounded state

\`\`\`quint
import num.* from "./num"

type State = { balance: U256 }
\`\`\`

## Initial state

### Initial

\`\`\`quint
pure val initial: State = { balance: 0 }
\`\`\`

## Transitions

### Add raw int

\`\`\`quint
pure def add(s: State, delta: int): State = { balance: s.balance + delta }
\`\`\`
`;

const FORGE_STD_TEST_STUB = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface Vm {
    function exists(string calldata path) external view returns (bool);
    function readFile(string calldata path) external view returns (string memory);
    function parseJson(string calldata json, string calldata key) external pure returns (bytes memory);
    function prank(address msgSender) external;
    function warp(uint256 newTimestamp) external;
}

abstract contract Test {
    Vm internal constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
}
`;

const VAULT_IMPL_SOL = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IVault} from "./gen/IVault.sol";

contract Vault is IVault {
    uint256 private constant MAX_SIGNED_AMOUNT = (1 << 127) - 1;
    VaultMode public mode = VaultMode.Active;
    uint256 public totalAssets;
    int128 public netFlow;
    uint32 public feeBps = 25;
    uint8 public decimals = 18;
    mapping(address => uint256) public balances;
    address[] private holders;
    mapping(address => bool) private seen;

    function deposit(uint256 amount, bytes32 refId, bytes calldata) external override {
        if (mode != VaultMode.Active || amount == 0) revert CanDeposit(amount, msg.sender);
        require(amount <= MAX_SIGNED_AMOUNT, "amount overflow");
        if (!seen[msg.sender]) {
            seen[msg.sender] = true;
            holders.push(msg.sender);
        }
        balances[msg.sender] += amount;
        totalAssets += amount;
        // forge-lint: disable-next-line(unsafe-typecast)
        netFlow += int128(uint128(amount));
        emit Deposited(msg.sender, amount, refId);
    }

    function withdraw(uint256 amount) external override {
        if (mode != VaultMode.Active || amount == 0 || balances[msg.sender] < amount) {
            revert CanWithdraw(amount, msg.sender);
        }
        require(amount <= MAX_SIGNED_AMOUNT, "amount overflow");
        balances[msg.sender] -= amount;
        totalAssets -= amount;
        // forge-lint: disable-next-line(unsafe-typecast)
        netFlow -= int128(uint128(amount));
        emit Withdrawn(msg.sender, amount);
    }

    function stateSnapshot() external view override returns (StateSnapshot memory) {
        BalancesEntry[] memory entries = new BalancesEntry[](holders.length);
        for (uint256 i = 0; i < holders.length; i++) {
            entries[i] = BalancesEntry({key: holders[i], value: balances[holders[i]]});
        }
        return StateSnapshot({
            mode: mode,
            totalAssets: totalAssets,
            netFlow: netFlow,
            feeBps: feeBps,
            decimals: decimals,
            balances: entries,
            position: Position({tag: PositionTag.Empty, locked: Position_Locked({amount: 0, unlockAt: 0})})
        });
    }
}
`;

const VAULT_TEST_SOL = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IVault} from "../src/gen/IVault.sol";
import {Vault} from "../src/Vault.sol";
import {VaultConformanceBase} from "./gen/VaultConformanceBase.t.sol";

contract VaultTest is VaultConformanceBase {
    function deployTarget() internal override returns (IVault) {
        return new Vault();
    }

    function encodeSender(string memory role) internal pure override returns (address) {
        return address(uint160(uint256(keccak256(bytes(role)))));
    }

    function test_depositAndWithdraw() public {
        address alice = encodeSender("alice");
        vm.prank(alice);
        target.deposit(100, bytes32(uint256(1)), "");
        IVault.StateSnapshot memory snap = target.stateSnapshot();
        require(snap.totalAssets == 100, "expected 100");
        address bob = encodeSender("bob");
        vm.prank(bob);
        try target.withdraw(1) {
            revert("another sender withdrew Alice's funds");
        } catch (bytes memory reason) {
            require(
                keccak256(reason) == keccak256(abi.encodeWithSelector(IVault.CanWithdraw.selector, 1, bob)),
                "wrong refusal"
            );
        }
        require(target.stateSnapshot().totalAssets == 100, "refusal changed assets");
        vm.prank(alice);
        target.withdraw(40);
        require(target.stateSnapshot().totalAssets == 60, "owner withdrawal failed");
        invariant_alwaysNonNegativeAssets();
    }
}
`;

function writeFoundryVaultProject(
  contractsDir: string,
  emittedFiles: readonly { readonly path: string; readonly content: string }[],
  fsPermissionsLine: string,
): void {
  fs.mkdirSync(path.join(contractsDir, "lib", "forge-std", "src"), { recursive: true });
  fs.writeFileSync(
    path.join(contractsDir, "foundry.toml"),
    [
      "[profile.default]",
      'src = "src"',
      'test = "test"',
      'script = "script"',
      'out = "out"',
      'libs = ["lib"]',
      'remappings = ["forge-std/=lib/forge-std/src/"]',
      fsPermissionsLine,
      "",
    ].join("\n"),
    "utf8",
  );
  fs.writeFileSync(path.join(contractsDir, "lib", "forge-std", "src", "Test.sol"), FORGE_STD_TEST_STUB, "utf8");
  for (const file of emittedFiles) {
    const dest = path.join(contractsDir, file.path);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, file.content, "utf8");
  }
  fs.writeFileSync(path.join(contractsDir, "src", "Vault.sol"), VAULT_IMPL_SOL, "utf8");
  fs.writeFileSync(path.join(contractsDir, "test", "Vault.t.sol"), VAULT_TEST_SOL, "utf8");
}

async function prepareVaultFoundryFixture(
  prefix: string,
  fsPermissionsLine: string,
): Promise<{
  readonly root: string;
  readonly contractsDir: string;
  readonly specs: Spec[];
  readonly models: Map<string, Model>;
  readonly model: Model;
  readonly emittedFiles: readonly { readonly path: string; readonly content: string }[];
  readonly owner: ResolvedOwnerConfig;
  readonly mem: ReturnType<typeof makeMemory>;
}> {
  const { specs, models, model } = await compileSpecMd("vault", VAULT_SPEC_MD);
  const root = makeTempDir(prefix);
  const contractsDir = path.join(root, "contracts");
  const owner = makeSolidityOwnerConfig();
  const emitted = await solidityTarget.emitOwner({
    root,
    ownerDir: contractsDir,
    namespace: "vault",
    owner,
    specs,
    models,
    needed: ["vault", "num"],
  });
  writeFoundryVaultProject(contractsDir, emitted.files, fsPermissionsLine);
  return { root, contractsDir, specs, models, model, emittedFiles: emitted.files, owner, mem: makeMemory(root) };
}

function runFoundryVaultTests(
  fx: { root: string; contractsDir: string; owner: ResolvedOwnerConfig; specs: Spec[]; mem: ReturnType<typeof makeMemory> },
) {
  return solidityTarget.runTests?.({
    root: fx.root,
    ownerDir: fx.contractsDir,
    dirPrefix: "contracts",
    owner: fx.owner,
    specs: fx.specs,
    mode: "normal",
    fresh: true,
    memory: fx.mem,
  });
}

function makeMinimalFoundryProject(prefix: string): { root: string; contractsDir: string } {
  const root = makeTempDir(prefix);
  const contractsDir = path.join(root, "contracts");
  fs.mkdirSync(path.join(contractsDir, "src"), { recursive: true });
  fs.mkdirSync(path.join(contractsDir, "test"), { recursive: true });
  fs.writeFileSync(path.join(contractsDir, "foundry.toml"), '[profile.default]\nsrc = "src"\ntest = "test"\nout = "out"\n', "utf8");
  return { root, contractsDir };
}

describe("Mode-2 EVM/Solidity emitter and TargetBackend", () => {
  it.concurrent("emits I<Name>.sol and <Name>ConformanceBase.t.sol with bounded types, events, errors, snapshot, and citations", async () => {
    const { specs, models, model } = await compileSpecMd("vault", VAULT_SPEC_MD);
    const emitted = emitSolidityModule(model.ir);

    expect(emitted.interfaceName).toBe("IVault");
    expect(emitted.interfacePath).toBe("src/gen/IVault.sol");
    expect(emitted.conformancePath).toBe("test/gen/VaultConformanceBase.t.sol");

    expect(emitted.interfaceContent).toContain("// SPDX-License-Identifier: MIT");
    expect(emitted.interfaceContent).toContain("pragma solidity ^0.8.28;");
    expect(emitted.interfaceContent).toContain("enum VaultMode { Active, Paused }");
    expect(emitted.interfaceContent).toContain("enum PositionTag { Empty, Locked }");
    expect(emitted.interfaceContent).toContain("struct Position_Locked {");
    expect(emitted.interfaceContent).toContain("uint256 amount;");
    expect(emitted.interfaceContent).toContain("uint64 unlockAt;");
    expect(emitted.interfaceContent).toContain("event Deposited(address indexed owner, uint256 amount, bytes32 indexed refId);");
    expect(emitted.interfaceContent).toContain("event Withdrawn(address indexed owner, uint256 amount);");
    expect(emitted.interfaceContent).toContain("error CanDeposit(uint256 amount, address sender);");
    expect(emitted.interfaceContent).toContain("error CanWithdraw(uint256 amount, address sender);");
    expect(emitted.interfaceContent).toContain("struct StateSnapshot {");
    expect(emitted.interfaceContent).toContain("int128 netFlow;");
    expect(emitted.interfaceContent).toContain("uint32 feeBps;");
    expect(emitted.interfaceContent).toContain("uint8 decimals;");
    expect(emitted.interfaceContent).toContain("BalancesEntry[] balances;");
    expect(emitted.interfaceContent).toContain("function deposit(uint256 amount, bytes32 refId, bytes calldata memo) external;");
    expect(emitted.interfaceContent).toContain("function withdraw(uint256 amount) external;");
    expect(emitted.interfaceContent).toContain("function stateSnapshot() external view returns (StateSnapshot memory);");

    expect(emitted.conformanceContent).toContain("abstract contract VaultConformanceBase is Test");
    expect(emitted.conformanceContent).toContain("function deployTarget() internal virtual returns (IVault);");
    expect(emitted.conformanceContent).toContain("function encodeSender(string memory role) internal virtual returns (address);");
    expect(emitted.conformanceContent).toContain("function test_replaySavedCounterexamples() public virtual");
    expect(emitted.conformanceContent).toContain("function _replayCounterexampleTrace(string memory traceJson)");
    expect(emitted.conformanceContent).toContain(".trace[");
    expect(emitted.conformanceContent).toContain("latest.json");
    expect(emitted.conformanceContent).toContain("vm.readFile");
    expect(emitted.conformanceContent).toContain("vm.parseJson");
    expect(emitted.conformanceContent).toContain("vm.prank");
    expect(emitted.conformanceContent).toContain(fixtureCitation("spec/vault.md", "Rules / Total assets remain non-negative"));
    expect(emitted.conformanceContent).toContain("function invariant_alwaysNonNegativeAssets() public view virtual");
    expect(emitted.conformanceContent).toContain('require((snap.totalAssets >= 0), "alwaysNonNegativeAssets violated");');

    const ownerOut = await solidityTarget.emitOwner({
      root: "/tmp/repo",
      ownerDir: "/tmp/repo/contracts",
      namespace: "vault",
      owner: makeSolidityOwnerConfig(),
      specs,
      models,
      needed: ["vault", "num"],
    });
    expect(ownerOut.files.map((f) => [f.path, f.ownerRoot])).toEqual([
      ["src/gen/IVault.sol", true],
      ["test/gen/VaultConformanceBase.t.sol", true],
      ["test/gen/VaultReplay.t.sol", true],
    ]);
    expect(emitted.replayPath).toBe("test/gen/VaultReplay.t.sol");
    expect(emitted.replayContent).toContain('VM.envOr("VIBESTACK_REPLAY_JSON", "")');
    expect(emitted.replayContent).not.toContain("forge-std/Test.sol");
  });

  it("binds unsigned state bounds to the actual standard predicates and refuses changed or shadowed definitions", async () => {
    const vault = VAULT_SPEC_MD.replace("alwaysNonNegativeAssets(s: State): bool = s.totalAssets >= 0", [
      "alwaysBound(s: State): bool = isU256(s.totalAssets)",
      "pure def alwaysNarrow(s: State): bool = isU64(s.totalAssets)",
      "pure def alwaysSigned(s: State): bool = isU256(s.netFlow)",
      "pure def alwaysArithmetic(s: State): bool = isU256(s.totalAssets + 1)",
    ].join("\n"));
    const compile = async (shadow?: string, alter?: (qnt: string) => string) => {
      const specs = readSpecs(makeTempDir("vs-sol-origin-"), { "spec/vault.md": vault, ...(shadow ? { "spec/num.md": shadow } : {}) });
      const { models } = await compileSpecsWithQuint(specs.map((spec) => spec.file === "std/num.md" && alter
        ? { ...spec, qnt: alter(spec.qnt) } : spec), makeTempDir("vs-sol-origin-qnt-"));
      return emitSolidityModule(models.get("vault")!.ir);
    };
    const emitted = await compile();
    for (const output of [emitted.conformanceContent, emitted.replayContent]) {
      expect(output).toContain('require((snap.totalAssets <= type(uint256).max), "alwaysBound violated");');
      expect(output).toContain('require((snap.totalAssets <= type(uint64).max), "alwaysNarrow violated");');
    }
    expect(emitted.conformanceContent).toContain("untranslated invariant alwaysSigned");
    expect(emitted.conformanceContent).toContain("untranslated invariant alwaysArithmetic");
    const shadow = fs.readFileSync(path.resolve(import.meta.dirname, "../../std/num.md"), "utf8");
    const shadowSpecs = readSpecs(makeTempDir("vs-sol-local-"), { "spec/num.md": [
      "# Local numbers", "", "## State", "", "### Flag", "", "```quint",
      "type State = { ready: bool }", "pure val initial: State = { ready: true }",
      "pure def toggle(s: State): State = { ready: not(s.ready) }", "```", "",
    ].join("\n") });
    const { models: localModels } = await compileSpecsWithQuint(shadowSpecs, makeTempDir("vs-sol-local-qnt-"));
    const local = await solidityTarget.emitOwner({
      root: "/tmp/repo", ownerDir: "/tmp/repo/contracts", namespace: "local", owner: makeSolidityOwnerConfig(),
      specs: shadowSpecs, models: localModels, needed: ["num"],
    });
    expect(local.files.map((file) => file.path)).toContain("test/gen/NumReplay.t.sol");
    for (const rejected of [
      await compile(shadow),
      await compile(undefined, (qnt) => qnt.replace("x <= MAX_U256", "x < MAX_U256")),
      await compile(undefined, (qnt) => qnt.replace(/(MAX_U256: U256 = )\d+/, "$1" + "123")),
    ]) {
      expect(rejected.conformanceContent).toContain("untranslated invariant alwaysBound");
      expect(rejected.replayContent).not.toContain("alwaysBound violated");
    }
  });

  it.concurrent("hard-refuses raw unbounded Quint int in state structs and transition parameters", async () => {
    const { model: badState } = await compileSpecMd("badState", UNBOUNDED_STATE_SPEC_MD);
    expect(() => emitSolidityModule(badState.ir)).toThrow(/State\.balance.*std\/num\.md/);

    const { model: badParam } = await compileSpecMd("badParam", UNBOUNDED_PARAM_SPEC_MD);
    expect(() => emitSolidityModule(badParam.ir)).toThrow(/transition add parameter delta.*std\/num\.md/);
  });

  it("compiles emitted IVault.sol + ConformanceBase + implementing Vault contract with real forge build and forge test", async () => {
    const fx = await prepareVaultFoundryFixture("vs-sol-forge-", 'fs_permissions = [{ access = "read", path = "./test/counterexamples" }]');
    const tc = await solidityTarget.typecheck({
      root: fx.root,
      ownerDir: fx.contractsDir,
      dirPrefix: "contracts",
      owner: fx.owner,
      memory: fx.mem,
    });
    expect(tc?.ok, tc?.detail).toBe(true);
    expect(fs.existsSync(path.join(fx.contractsDir, "out", "Vault.sol", "Vault.abi.json"))).toBe(true);

    const tests = await runFoundryVaultTests(fx);
    expect(tests?.ok, tests?.detail).toBe(true);
    expect(tests?.summary).toMatch(/\([1-9]\d* passed/);
  }, 120_000);

  it("refuses and never caches empty or entirely skipped Foundry suites", async () => {
    const { root, contractsDir } = makeMinimalFoundryProject("vs-sol-empty-");
    const req = { root, ownerDir: contractsDir, dirPrefix: "contracts", owner: makeSolidityOwnerConfig(), specs: [], memory: makeMemory(root), mode: "normal", fresh: false } as const;
    const file = path.join(contractsDir, "test", "Probe.t.sol");
    const { withTestsTools } = await import("../../cache.ts");
    const run = () => withTestsTools(false, () => solidityTarget.runTests?.(req));
    const empty = { ok: false, cacheable: false, summary: "Foundry reported no passing tests" };
    fs.writeFileSync(file, "pragma solidity ^0.8.28; contract Probe {}");
    expect(await run()).toMatchObject(empty);
    expect(await run()).toMatchObject(empty);
    fs.writeFileSync(file, "pragma solidity ^0.8.28; contract Probe { function test_replayQuintTraces() public pure {} }");
    expect(await run()).toMatchObject(empty);
    fs.writeFileSync(file, [
      "pragma solidity ^0.8.28;",
      "interface Vm { function skip(bool) external; }",
      "contract Probe {",
      '    function test_probe() public { Vm(address(uint160(uint256(keccak256("hevm cheat code"))))).skip(true); }',
      "}",
    ].join("\n"));
    expect(await run()).toMatchObject({ ...empty, detail: expect.stringContaining("1 skipped") });
    fs.writeFileSync(file, "pragma solidity ^0.8.28; contract Probe { function test_probe() public pure { assert(1 + 1 == 2); } }");
    expect(await run()).toMatchObject({ ok: true, summary: expect.stringContaining("1 passed") });
    expect(await run()).toMatchObject({ ok: true, summary: expect.stringContaining("(cached)") });
  });

  async function checkFoundryAbi() {
    const root = makeTempDir("vs-sol-wagmi-");
    const contractsDir = path.join(root, "contracts");
    const webDir = path.join(root, "apps", "web");
    fs.mkdirSync(path.join(contractsDir, "out", "Vault.sol"), { recursive: true });
    fs.mkdirSync(path.join(webDir, "src", "gen"), { recursive: true });

    fs.writeFileSync(
      path.join(contractsDir, "out", "Vault.sol", "Vault.abi.json"),
      JSON.stringify([
        { type: "function", name: "deposit", inputs: [{ type: "uint256" }] },
        { type: "event", name: "Deposited", inputs: [{ type: "address" }] },
      ]),
      "utf8",
    );
    fs.writeFileSync(
      path.join(webDir, "wagmi.config.ts"),
      `export default { out: "src/gen/wagmi.ts" };\n`,
      "utf8",
    );

    const missing = checkWagmiAbiSync(root, contractsDir);
    expect(missing.checked).toBe(true);
    expect(missing.ok).toBe(false);
    expect(missing.message).toContain("wagmi generate");

    fs.writeFileSync(
      path.join(webDir, "src", "gen", "wagmi.ts"),
      `export const vaultAbi = [{ type: "function", name: "deposit" }] as const;\n`,
      "utf8",
    );
    const drifted = checkWagmiAbiSync(root, contractsDir);
    expect(drifted.ok).toBe(false);
    expect(drifted.message).toContain("Deposited");

    fs.writeFileSync(
      path.join(webDir, "src", "gen", "wagmi.ts"),
      `export const vaultAbi = [{ type: "function", name: "deposit", inputs: [{ type: "uint128" }] }, { type: "event", name: "Deposited", inputs: [{ type: "address" }] }] as const;\n`,
      "utf8",
    );
    const paramDrifted = checkWagmiAbiSync(root, contractsDir);
    expect(paramDrifted.ok).toBe(false);
    expect(paramDrifted.message).toContain("function:deposit(uint256)");

    fs.writeFileSync(
      path.join(webDir, "src", "gen", "wagmi.ts"),
      `export const vaultAbi = [{ type: "function", name: "deposit", inputs: [{ type: "uint256" }] }, { type: "event", name: "Deposited", inputs: [{ type: "address" }] }] as const;\n`,
      "utf8",
    );
    expect(checkWagmiAbiSync(root, contractsDir).ok).toBe(true);

    fs.mkdirSync(path.join(contractsDir, "src"), { recursive: true });
    fs.writeFileSync(path.join(contractsDir, "foundry.toml"), '[profile.default]\nsrc = "src"\n', "utf8");
    fs.writeFileSync(
      path.join(contractsDir, "src", "Bad.sol"),
      "// SPDX-License-Identifier: MIT\npragma solidity ^0.8.28;\ncontract Bad { function f() external view returns (address) { return tx.origin; } }\n",
      "utf8",
    );
    const policyFail = await solidityTarget.typecheck({
      root,
      ownerDir: contractsDir,
      dirPrefix: "contracts",
      owner: makeSolidityOwnerConfig(),
      memory: makeMemory(root),
    });
    expect(policyFail?.ok).toBe(false);
    expect(policyFail?.detail).toContain("solidity/tx-origin");

    const parsedForge = parseForgeTestJson(JSON.stringify({
      "test/Vault.t.sol:VaultTest": {
        test_results: {
          "test_ok()": { status: "Success" },
          "test_bad()": { status: "Failure", reason: "assertion failed" },
        },
      },
    }));
    expect(parsedForge.passed).toBe(1);
    expect(parsedForge.failed).toBe(1);
    expect(parsedForge.failures[0]).toContain("assertion failed");

    expect(solidityTarget.id).toBe("solidity");
    expect(solidityTarget.mode).toBe("contract-conformance");
    expect(solidityTarget.extensions).toEqual([".sol"]);
    expect(solidityTarget.manifestFiles).toEqual(["foundry.toml", "remappings.txt"]);
    expect(solidityTarget.lockFiles).toEqual([".gitmodules"]);
    expect(solidityTarget.ignoreDirs).toEqual(["out", "cache", "broadcast", "lib"]);
    expect(solidityTarget.isTestFile?.("test/Vault.t.sol")).toBe(true);
    expect(solidityTarget.isTestFile?.("src/Vault.sol")).toBe(false);

    const fp = await solidityTarget.fingerprint(contractsDir);
    expect(fp.id).toBe("solidity");
  }

  it("tracks only Foundry metadata and invalidates the fingerprint on each manifest edit", async () => {
    const { contractsDir } = makeMinimalFoundryProject("vs-sol-fingerprint-");
    const names = [...solidityTarget.manifestFiles, ...solidityTarget.lockFiles].sort();
    for (const name of names) fs.writeFileSync(path.join(contractsDir, name), "");
    let previous = await solidityTarget.fingerprint(contractsDir);
    expect(previous.version).not.toBe("unknown");
    expect(Object.keys(previous.extra ?? {}).sort()).toEqual(names);
    for (const name of names) {
      fs.appendFileSync(path.join(contractsDir, name), "\n");
      const current = await solidityTarget.fingerprint(contractsDir);
      expect(current.extra?.[name]).not.toBe(previous.extra?.[name]);
      expect(current.version).toBe(previous.version);
      previous = current;
    }
  });

  it("invalidates Foundry inputs for profile edits and scopes fuzz settings to tests", () => {
    const { contractsDir } = makeMinimalFoundryProject("vs-sol-env-");
    const input = (kind: "types" | "tests" | "driver") => solidityTarget.inputFingerprint?.(contractsDir, kind, "normal");
    try {
      vi.stubEnv("FOUNDRY_PROFILE", "default");
      vi.stubEnv("FOUNDRY_FUZZ_RUNS", "256");
      const types = input("types"), tests = input("tests"), driver = input("driver");
      vi.stubEnv("FOUNDRY_FUZZ_RUNS", "512");
      expect(input("types")).toBe(types);
      expect(input("driver")).toBe(driver);
      const fuzz = input("tests");
      expect(fuzz).not.toBe(tests);
      vi.stubEnv("FOUNDRY_PROFILE", "ci");
      expect(input("types")).not.toBe(types);
      expect(input("tests")).not.toBe(fuzz);
      expect(input("driver")).not.toBe(driver);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  async function checkFoundryFormatting() {
    const { root, contractsDir } = makeMinimalFoundryProject("vs-sol-fmt-");
    fs.writeFileSync(
      path.join(contractsDir, "src", "Unformatted.sol"),
      "// SPDX-License-Identifier: MIT\npragma solidity ^0.8.28;\ncontract Unformatted{function x()external pure returns(uint256){return 1;}}\n",
      "utf8",
    );

    const owner = makeSolidityOwnerConfig();
    const fmtFail = await solidityTarget.typecheck({
      root,
      ownerDir: contractsDir,
      dirPrefix: "contracts",
      owner,
      memory: makeMemory(root),
    });
    expect(fmtFail?.ok).toBe(false);
    expect(fmtFail?.summary).toContain("forge fmt");

    const skipFormatOwner = makeSolidityOwnerConfig({
      stages: { ...owner.stages, format: "skip" },
    });
    const fmtSkipped = await solidityTarget.typecheck({
      root,
      ownerDir: contractsDir,
      dirPrefix: "contracts",
      owner: skipFormatOwner,
      memory: makeMemory(root),
    });
    expect(fmtSkipped?.ok, fmtSkipped?.detail).toBe(true);
  }

  async function replayAndDeployVault() {
    const fx = await prepareVaultFoundryFixture("vs-sol-replay-", "fs_permissions = []");
    const { root, contractsDir, specs, model, emittedFiles, owner, mem } = fx;
    fs.mkdirSync(path.join(contractsDir, "script"), { recursive: true });
    fs.writeFileSync(
      path.join(contractsDir, "script", "Deploy.s.sol"),
      [
        "// SPDX-License-Identifier: MIT",
        "pragma solidity ^0.8.28;",
        "",
        'import {Vault} from "../src/Vault.sol";',
        "",
        "interface IScriptVm {",
        "    function startBroadcast() external;",
        "    function stopBroadcast() external;",
        "}",
        "",
        "contract DeployScript {",
        '    IScriptVm private constant VM = IScriptVm(address(uint160(uint256(keccak256("hevm cheat code")))));',
        "",
        "    function run() external returns (Vault deployed) {",
        "        VM.startBroadcast();",
        "        deployed = new Vault();",
        "        VM.stopBroadcast();",
        "    }",
        "}",
        "",
      ].join("\n"),
      "utf8",
    );

    const vaultSpec = specs.find((s) => s.name === "vault")!;
    const runReplay = (traces: Parameters<NonNullable<typeof solidityTarget.replay>>[0]["traces"], wireRoundtrip = false) =>
      solidityTarget.replay?.({ root, ownerDir: contractsDir, owner, spec: vaultSpec, model, traces, wireRoundtrip, memory: mem });
    const tc = await solidityTarget.typecheck({ root, ownerDir: contractsDir, dirPrefix: "contracts", owner, memory: mem });
    expect(tc?.ok, tc?.detail).toBe(true);

    const partial = [[
      {
        state: {
          mode: "Active",
          totalAssets: 0n,
          netFlow: 0n,
          feeBps: 25,
          decimals: 18,
          balances: {},
          position: { tag: "Empty" },
        },
      },
      {
        event: { type: "deposit", amount: 100, by: "alice" },
        state: {
          mode: "Active",
          totalAssets: 100n,
          netFlow: 100n,
          feeBps: 25,
          decimals: 18,
          balances: { alice: 100n },
          position: { tag: "Locked", value: { amount: 50n, unlockAt: 1000n } },
        },
      },
      {
        event: { type: "withdraw", amount: 40, by: "alice" },
        state: {
          mode: "Active",
          totalAssets: 60n,
          netFlow: 60n,
          feeBps: 25,
          decimals: 18,
          balances: { alice: 60n },
          position: { tag: "Empty" },
        },
      },
    ]];

    const config = path.join(contractsDir, "foundry.toml");
    const before = fs.readFileSync(config, "utf8");
    expect(await runReplay(partial, true)).toMatchObject({ ok: false, cacheable: false, detail: expect.stringContaining("missing deposit argument refId") });
    const [start, paid, drawn] = partial[0]!;
    const deposit = { ...paid!, event: { ...paid!.event!, refId: { digest: "001" }, memo: [1, 2] } };
    const divergent = await runReplay([[start!, deposit, drawn!]], true);
    expect(divergent?.ok).toBe(false);
    expect(divergent?.detail).toContain("diverged from Quint");
    const validTraces = [[start!, { ...deposit, state: { ...deposit.state, position: { tag: "Empty" } } }, drawn!]];
    const replay1 = await runReplay(validTraces, true);
    expect(replay1?.ok, replay1?.detail).toBe(true);
    expect(replay1?.summary).toContain("Foundry replay agrees with Quint");

    const replay2 = await runReplay(validTraces, true);
    expect(replay2?.ok, replay2?.detail).toBe(true);
    expect(replay2?.summary).toContain("(cached)");
    try {
      vi.stubEnv("FOUNDRY_FUZZ_RUNS", process.env.FOUNDRY_FUZZ_RUNS === "73" ? "74" : "73");
      const replay3 = await runReplay(validTraces, true);
      expect(replay3?.ok, replay3?.detail).toBe(true);
      expect(replay3?.summary).not.toContain("(cached)");
    } finally {
      vi.unstubAllEnvs();
    }
    expect(fs.readFileSync(config, "utf8")).toBe(before);

    const oobReplay = await runReplay([[{
      state: {
        mode: "Active",
        totalAssets: 0n,
        netFlow: 0n,
        feeBps: 25,
        decimals: 300,
        balances: {},
        position: { tag: "Empty" },
      },
    }]]);
    expect(oobReplay?.ok).toBe(false);
    expect(oobReplay?.detail).toContain("U8");

    const unknownEventReplay = await runReplay([[{
      event: { type: "unknownAction" },
      state: {
        mode: "Active",
        totalAssets: 0n,
        netFlow: 0n,
        feeBps: 25,
        decimals: 18,
        balances: {},
        position: { tag: "Empty" },
      },
    }]]);
    expect(unknownEventReplay?.ok).toBe(false);

    writeFoundryVaultProject(
      contractsDir,
      emittedFiles,
      'fs_permissions = [{ access = "read", path = "./test/counterexamples" }, { access = "read", path = "./out" }]',
    );
    const tests = await runFoundryVaultTests(fx);
    expect(tests?.ok, tests?.detail).toBe(true);

    return fx;
  }

  it("replays Vault without filesystem grants and fails a reverting offline deployment", async () => {
    const fx = await replayAndDeployVault();
    const deploy = path.join(fx.contractsDir, "script", "Deploy.s.sol");
    const source = fs.readFileSync(deploy, "utf8");
    fs.writeFileSync(deploy, source.replace("VM.startBroadcast();", 'revert("deployment denied");'));
    const rejected = await runFoundryVaultTests(fx);
    expect(rejected).toMatchObject({ ok: false, cacheable: false, summary: expect.stringContaining("deploy script dry-run failed") });
    expect(rejected?.detail).toContain("deployment denied");
  }, 120_000);

  it.concurrent("emits revert stubs for untranslated always/step rules and checks translated step rules", async () => {
    const stepSpec = `# Counter Rules

## Types

### Types

\`\`\`quint
import num.* from "./num"

type Address = str
type State = { count: U64, items: List[U64] }
\`\`\`

## Initial state

### Initial

\`\`\`quint
pure val initial: State = { count: 0, items: List() }
\`\`\`

## Transitions

### Increment

\`\`\`quint
pure def inc(s: State, delta: U64, by: Address): State = {
  ...s,
  count: s.count + delta
}
\`\`\`

## Rules

### Count never negative

\`\`\`quint
pure def alwaysNonNegative(s: State): bool = s.count >= 0
\`\`\`

### Items sum non-negative

\`\`\`quint
pure def alwaysItemsSumNonNeg(s: State): bool = s.items.foldl(0, (a, b) => a + b) >= 0
\`\`\`

### Count monotonic

\`\`\`quint
pure def stepMonotonic(before: State, after: State): bool = after.count >= before.count
\`\`\`

### Complex step

\`\`\`quint
pure def stepComplex(before: State, after: State): bool = after.items.foldl(0, (a, b) => a + b) >= before.items.foldl(0, (a, b) => a + b)
\`\`\`
`;
    const { model } = await compileSpecMd("counterRules", stepSpec);
    const emitted = emitSolidityModule(model.ir);
    expect(emitted.conformanceContent).toContain('require((snap.count >= 0), "alwaysNonNegative violated");');
    expect(emitted.conformanceContent).toContain('revert("untranslated invariant alwaysItemsSumNonNeg');
    expect(emitted.conformanceContent).toContain("function check_stepMonotonic(ICounterRules.StateSnapshot memory prevSnap, ICounterRules.StateSnapshot memory snap) public pure virtual");
    expect(emitted.conformanceContent).toContain('require((snap.count >= prevSnap.count), "stepMonotonic violated");');
    expect(emitted.conformanceContent).toContain('revert("untranslated step rule stepComplex');
  });

  it("checks Foundry formatting, policy failures, test counts and ABI drift for every Wagmi output", async () => {
    await checkFoundryAbi();
    await checkFoundryFormatting();
    checkFoundryArtifacts();
  }, 120_000);

  it("flags wagmi ABI drift in stateMutability, indexed and anonymous alone", () => {
    const root = makeTempDir("vs-sol-wagmi-mutability-");
    const contractsDir = path.join(root, "contracts");
    const webDir = path.join(root, "apps", "web");
    fs.mkdirSync(path.join(contractsDir, "out", "Vault.sol"), { recursive: true });
    fs.mkdirSync(path.join(webDir, "src", "gen"), { recursive: true });
    fs.writeFileSync(
      path.join(contractsDir, "out", "Vault.sol", "Vault.abi.json"),
      JSON.stringify([
        { type: "function", name: "transfer", stateMutability: "nonpayable", inputs: [{ type: "address" }], outputs: [] },
        { type: "event", name: "Transfer", anonymous: false, inputs: [{ type: "address", indexed: true }] },
      ]),
      "utf8",
    );
    fs.writeFileSync(path.join(webDir, "wagmi.config.ts"), `export default { out: "src/gen/wagmi.ts" };\n`, "utf8");
    const writeWagmi = (mutability: string, indexed: boolean, anonymous: boolean) =>
      fs.writeFileSync(
        path.join(webDir, "src", "gen", "wagmi.ts"),
        `export const vaultAbi = [{ type: "function", name: "transfer", stateMutability: "${mutability}", inputs: [{ type: "address" }], outputs: [] }, { type: "event", name: "Transfer", anonymous: ${anonymous}, inputs: [{ type: "address", indexed: ${indexed} }] }] as const;\n`,
        "utf8",
      );
    writeWagmi("view", true, false);
    expect(checkWagmiAbiSync(root, contractsDir).ok).toBe(false);
    writeWagmi("nonpayable", false, false);
    expect(checkWagmiAbiSync(root, contractsDir).ok).toBe(false);
    writeWagmi("nonpayable", true, true);
    expect(checkWagmiAbiSync(root, contractsDir).ok).toBe(false);
    writeWagmi("nonpayable", true, false);
    expect(checkWagmiAbiSync(root, contractsDir).ok).toBe(true);
  });

  function checkFoundryArtifacts() {
    expect(forgeTestArgsForMode("normal")).toContain("256");
    expect(forgeTestArgsForMode("nightly")).toContain("2048");

    const root = makeTempDir("vs-sol-wagmi-multi-");
    const contractsDir = path.join(root, "contracts");
    const webDir = path.join(root, "apps", "web");
    fs.mkdirSync(path.join(contractsDir, "src"), { recursive: true });
    fs.mkdirSync(path.join(webDir, "src", "gen"), { recursive: true });
    fs.writeFileSync(path.join(contractsDir, "src", "Vault.sol"), "pragma solidity ^0.8.28; contract Vault {}\n", "utf8");
    fs.writeFileSync(
      path.join(webDir, "wagmi.config.ts"),
      `export default [{ out: "src/gen/a.ts" }, { out: "src/gen/b.ts" }];\n`,
      "utf8",
    );

    const missingOut = checkWagmiAbiSync(root, contractsDir);
    expect(missingOut.checked).toBe(true);
    expect(missingOut.ok).toBe(false);
    expect(missingOut.message).toContain("forge build");

    fs.mkdirSync(path.join(contractsDir, "out", "Vault.sol"), { recursive: true });
    fs.writeFileSync(
      path.join(contractsDir, "out", "Vault.sol", "Vault.abi.json"),
      JSON.stringify([{ type: "function", name: "ping", inputs: [] }]),
      "utf8",
    );
    fs.writeFileSync(
      path.join(webDir, "src", "gen", "a.ts"),
      `export const abi = [{ type: "function", name: "ping", inputs: [] }] as const;\n`,
      "utf8",
    );
    const secondMissing = checkWagmiAbiSync(root, contractsDir);
    expect(secondMissing.ok).toBe(false);
    expect(secondMissing.message).toContain("src/gen/b.ts");

    fs.writeFileSync(
      path.join(webDir, "src", "gen", "b.ts"),
      `export const abi = [{ type: "function", name: "ping", inputs: [] }] as const;\n`,
      "utf8",
    );
    expect(checkWagmiAbiSync(root, contractsDir).ok).toBe(true);
  }

  it.concurrent("invokes the live user contract in Foundry replay and detects stateSnapshot divergence", async () => {
    const counterSpec = `# Counter

## Types

### Counter types

\`\`\`quint
import num.* from "./num"

type Address = str
type State = { count: U64 }
\`\`\`

## Initial state

### Zero count

\`\`\`quint
pure val initial: State = { count: 0 }
\`\`\`

## Transitions

### Increment

\`\`\`quint
pure def inc(s: State, delta: U64, by: Address): State = { count: s.count + delta }
\`\`\`
`;
    const { specs, models, model } = await compileSpecMd("counter", counterSpec);
    const root = makeTempDir("vs-sol-live-replay-");
    const contractsDir = path.join(root, "contracts");
    const owner = makeSolidityOwnerConfig();
    const emitted = await solidityTarget.emitOwner({
      root,
      ownerDir: contractsDir,
      namespace: "counter",
      owner,
      specs,
      models,
      needed: ["counter", "num"],
    });
    fs.mkdirSync(path.join(contractsDir, "lib", "forge-std", "src"), { recursive: true });
    fs.writeFileSync(
      path.join(contractsDir, "foundry.toml"),
      [
        "[profile.default]",
        'src = "src"',
        'test = "test"',
        'out = "out"',
        'libs = ["lib"]',
        'remappings = ["forge-std/=lib/forge-std/src/"]',
        'fs_permissions = [{ access = "read", path = "./out" }]',
        "",
      ].join("\n"),
      "utf8",
    );
    fs.writeFileSync(path.join(contractsDir, "lib", "forge-std", "src", "Test.sol"), FORGE_STD_TEST_STUB, "utf8");
    for (const file of emitted.files) {
      const dest = path.join(contractsDir, file.path);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, file.content, "utf8");
    }
    const writeCounterSol = (extra: string) => {
      fs.writeFileSync(
        path.join(contractsDir, "src", "Counter.sol"),
        [
          "// SPDX-License-Identifier: MIT",
          "pragma solidity ^0.8.28;",
          "",
          'import {ICounter} from "./gen/ICounter.sol";',
          "",
          "contract Counter is ICounter {",
          "    uint64 public count;",
          "",
          "    function inc(uint64 delta) external override {",
          `        count += delta${extra};`,
          "    }",
          "",
          "    function stateSnapshot() external view override returns (StateSnapshot memory) {",
          "        return StateSnapshot({count: count});",
          "    }",
          "}",
          "",
        ].join("\n"),
        "utf8",
      );
    };
    writeCounterSol("");

    const mem = makeMemory(root);

    const counterSpecObj = specs.find((s) => s.name === "counter")!;
    const traces = [[
      { state: { count: 0 } },
      { event: { type: "inc", delta: 5, by: "alice" }, state: { count: 5 } },
      { event: { type: "inc", delta: 3, by: "bob" }, state: { count: 8 } },
    ]];

    const replay = (input: Parameters<NonNullable<typeof solidityTarget.replay>>[0]["traces"]) => solidityTarget.replay?.({
      root, ownerDir: contractsDir, owner, spec: counterSpecObj, model, traces: input, wireRoundtrip: true, memory: mem,
    });
    expect(await replay([])).toMatchObject({ ok: true, cacheable: false, summary: "Foundry replay skipped (no traces supplied)" });
    expect(await replay([[]])).toMatchObject({ ok: false, cacheable: false });
    expect(await replay([...traces, []])).toMatchObject({ ok: false, cacheable: false });
    expect(fs.existsSync(path.join(contractsDir, "out"))).toBe(false);
    const initial = await replay([[{ state: { count: 0 } }]]);
    expect(initial?.ok, initial?.detail).toBe(true);
    expect(initial?.summary).toContain("1 trace");
    const tc1 = await solidityTarget.typecheck({ root, ownerDir: contractsDir, dirPrefix: "contracts", owner, memory: mem });
    expect(tc1?.ok, tc1?.detail).toBe(true);
    const mismatch = await replay([[{ state: { count: 1 } }]]);
    expect(mismatch?.ok).toBe(false);
    expect(mismatch?.detail).toContain("diverged from Quint");
    const passRes = await replay(traces);
    expect(passRes?.ok, passRes?.detail).toBe(true);
    const missingSender = { event: { type: "inc", delta: 1 }, state: { count: 1 } };
    expect(await replay([[missingSender]])).toMatchObject({
      ok: false, cacheable: false, detail: expect.stringContaining("missing inc argument by"),
    });
    const harness = path.join(contractsDir, "test/CounterReplayHarness.t.sol");
    fs.writeFileSync(harness, "pragma solidity ^0.8.28; contract Distractor { function test_unrelated() public pure {} }");
    expect(await replay(traces)).toMatchObject({ ok: false, cacheable: false });
    fs.unlinkSync(harness);
    fs.mkdirSync(path.join(root, "spec/counter"), { recursive: true });
    fs.writeFileSync(path.join(root, "spec/counter/index.md"), counterSpec.replace("pure val initial", "pure val deltaValues = Set(1, 2)\npure val initial"));
    fs.writeFileSync(path.join(root, "vibestack.json"), JSON.stringify({
      spec: { owners: { counter: { dir: "contracts", lang: "solidity" } } },
    }));
    const run = await check(root, "frozen", undefined, "normal", { only: ["replay"] });
    expect(run.ok, JSON.stringify(run.results)).toBe(true);
    const rows = run.results.filter((row) => row.stage === "replay");
    expect(rows.filter((row) => row.where === "std/num.md").map((row) => row.summary)).toEqual([expect.stringContaining("generated TypeScript")]);
    expect(rows.filter((row) => row.summary.includes("Foundry replay")).map((row) => row.where), JSON.stringify(run.results)).toEqual(["spec/counter/index.md"]);

    writeCounterSol(" + 1");
    const tc2 = await solidityTarget.typecheck({ root, ownerDir: contractsDir, dirPrefix: "contracts", owner, memory: makeMemory(root) });
    expect(tc2?.ok, tc2?.detail).toBe(true);

    const failRes = await solidityTarget.replay?.({
      root,
      ownerDir: contractsDir,
      owner,
      spec: counterSpecObj,
      model,
      traces,
      wireRoundtrip: false,
      memory: makeMemory(root),
    });
    expect(failRes?.ok).toBe(false);
    expect(failRes?.detail).toContain("diverged from Quint");
  }, 120_000);
});
