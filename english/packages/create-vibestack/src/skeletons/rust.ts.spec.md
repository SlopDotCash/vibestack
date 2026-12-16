# Module Specification: `rust.ts`

- **Source:** `packages/create-vibestack/src/skeletons/rust.ts` (TypeScript, rev `ad2df66dd423`)
- **Coverage:** 10 explained · 0 partial · 0 opaque (10 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `RustCounterFilesOptions` | readonly `packageName: string`, readonly `genCrateName: string`, readonly `displayName?: string` | `rust.ts:L4-L8` |

## Behaviors

### `RUST_TOOLCHAIN_TOML` (exported value)

- **Contract (declared/inferred):** Returns `"[toolchain]\nchannel = \"stable\"\ncomponents = [\"clippy\", \"rustfmt\"]\n"`

**Execution sequence:**
1. Sets `RUST_TOOLCHAIN_TOML` to ``[toolchain] channel = "stable" components = ["clippy", "rustfmt"] ``.

<details>
<summary>Details & Provenance (`rust.ts:L10-L13`, status: explained)</summary>

- Raw return type: `"[toolchain]\nchannel = \"stable\"\ncomponents = [\"clippy\", \"rustfmt\"]\n"`
- Source span: `packages/create-vibestack/src/skeletons/rust.ts:10-13` (offsets `328..432`, hash `6ae835b2a97d`)

</details>

### `RUST_DENY_TOML` (exported value)

- **Contract (declared/inferred):** Returns `"[advisories]\nyanked = \"deny\"\n\n[licenses]\nallow = [\n \"MIT\",\n \"Apache-2.0\",\n \"Apache-2.0 WITH LLVM-exception\",\n \"BSD-2-Clause\",\n \"BSD-3-Clause\",\n \"ISC\",\n \…`

**Execution sequence:**
1. Sets `RUST_DENY_TOML` to ``[advisories] yanked = "deny" [licenses] allow = [ "MIT", "Apache-2.0", "Apache-2.0…`.

<details>
<summary>Details & Provenance (`rust.ts:L15-L37`, status: explained)</summary>

- Raw return type: `"[advisories]\nyanked = \"deny\"\n\n[licenses]\nallow = [\n \"MIT\",\n \"Apache-2.0\",\n \"Apache-2.0 WITH LLVM-exception\",\n \"BSD-2-Clause\",\n \"BSD-3-Clause\",\n \"ISC\",\n \…`
- Source span: `packages/create-vibestack/src/skeletons/rust.ts:15-37` (offsets `434..765`, hash `a2f3e5a25891`)

</details>

### `buildRustLintsSection` (exported function)

- **Inputs:** `prefix: "workspace.lints" | "lints"`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``[${prefix}.rust] unsafe_code = "forbid" [${prefix}.clippy] unwrap_used = "deny" expect_u…`.

<details>
<summary>Details & Provenance (`rust.ts:L39-L54`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/rust.ts:39-54` (offsets `767..1136`, hash `10a47e451832`)

</details>

### `buildRustWorkspaceCargoHeader` (exported function)

- **Inputs:** `members: readonly string[]`, `resolver: "2" | "3"`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `memberList`: Calls `members.map((member) => JSON.stringify(member)).join(", ")`.
2. Returns ``[workspace] members = [${memberList}] resolver = "${resolver}" ${buildRustLintsSection("…`.

<details>
<summary>Details & Provenance (`rust.ts:L56-L72`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/rust.ts:56-72` (offsets `1138..1537`, hash `bee73c12d258`)

</details>

### `buildRustCounterCargoToml` (exported function)

- **Inputs:** `options: RustCounterFilesOptions`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${buildRustWorkspaceCargoHeader(["gen"])} [package] name = "${options.packageName}" vers…`.

<details>
<summary>Details & Provenance (`rust.ts:L74-L89`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/rust.ts:74-89` (offsets `1539..1861`, hash `9ff9b7bea23b`)

</details>

### `buildRustCounterLibRs` (exported function)

- **Inputs:** `genCrateName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``#![forbid(unsafe_code)] // spec/counter/index.md, "Story: Count up" use core::convert::I…`.

<details>
<summary>Details & Provenance (`rust.ts:L91-L134`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/rust.ts:91-134` (offsets `1863..2912`, hash `f94712f494b0`)

</details>

### `buildRustCounterDriverRs` (exported function)

- **Inputs:** `packageName: string`, `genCrateName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``#![forbid(unsafe_code)] // spec/counter/index.md, "Story: Count up" use core::convert::I…`.

<details>
<summary>Details & Provenance (`rust.ts:L136-L231`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/rust.ts:136-231` (offsets `2914..5479`, hash `ad3dad9e6b10`)

</details>

### `buildRustCounterTestRs` (exported function)

- **Inputs:** `packageName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``// spec/counter/index.md, "Story: Count up" use ${packageName}::CounterService; #[test] …`.

<details>
<summary>Details & Provenance (`rust.ts:L233-L256`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/rust.ts:233-256` (offsets `5481..6129`, hash `b413f85dd499`)

</details>

### `scaffoldRust` (exported function)

- **Inputs:** `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `crateName`: Calls `toIdent(plan.projectName)`.
2. Sets `genCrateName` to `"vs_spec_gen"`.
3. Calls `writeFiles(plan.targetDir, { ".gitignore": `${DEFAULT_GITIGNORE}target/\n`, ".github/wo…`.

<details>
<summary>Details & Provenance (`rust.ts:L258-L327`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/rust.ts:258-327` (offsets `6131..8408`, hash `74a5126279c1`)

</details>
