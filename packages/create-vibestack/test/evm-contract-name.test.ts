import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, test } from "vitest";
import { parseArgs } from "../src/plan.ts";
import { scaffoldEvm } from "../src/skeletons/evm.ts";

test.each([
  ["i-vault", "IVaultContract"],
  ["i_vault", "IVaultContract"],
  ["deploy-script", "DeployScriptContract"],
  ["i-script-vm", "IScriptVmContract"],
  ["vault-conformance-base", "VaultConformanceBaseContract"],
  ["vault-replay", "VaultReplayContract"],
  ["vault-replay-harness", "VaultReplayHarnessContract"],
  ["vaultreplayharness", "VaultreplayharnessContract"],
  ["vault-replay-test", "VaultReplayTestContract"],
  ["vault-evm", "VaultEvm"],
])("scaffolds %s with the contract name %s", (projectName, contractName) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-evm-"));
  try {
    const plan = parseArgs([projectName, "--target", "evm", "--no-install"], cwd, "0.7.2", { targetsRoot: cwd });
    if (plan.kind !== "create") throw new Error("Expected an EVM scaffold plan");
    scaffoldEvm(plan);

    const readContractFile = (file: string) => fs.readFileSync(path.join(plan.targetDir, "contracts", file), "utf8");
    expect(readContractFile(`src/${contractName}.sol`)).toContain(`contract ${contractName} is IVault {`);
    expect(readContractFile("src/gen/IVault.sol")).toContain("interface IVault {");

    const deploy = readContractFile("script/Deploy.s.sol");
    const replay = readContractFile("test/VaultReplayHarness.t.sol");
    const conformance = readContractFile(`test/${contractName}.t.sol`);
    expect(deploy).toContain("contract DeployScript {");
    expect(replay).toContain("contract VaultReplayHarness is VaultReplayTest {");
    expect(conformance).toContain(`contract ${contractName}Test is VaultConformanceBase {`);
    for (const consumer of [deploy, replay, conformance]) {
      expect(consumer).toContain(`import {${contractName}} from "../src/${contractName}.sol";`);
      expect(consumer).toContain(`new ${contractName}(`);
    }

    const driver = readContractFile("test/drivers/vault.driver.ts");
    expect(driver).toContain(`const CONTRACT_NAME = "${contractName}";`);
    expect(driver).toContain(`../../out/${contractName}.sol/${contractName}.json`);
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});
