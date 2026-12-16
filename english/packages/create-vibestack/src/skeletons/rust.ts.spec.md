# rust.ts

*Source: [packages/create-vibestack/src/skeletons/rust.ts](../../../../../packages/create-vibestack/src/skeletons/rust.ts) · TypeScript · rev `ad2df66dd423`*

## Data Shapes & Contracts

### `RustCounterFilesOptions` *(Data Shape)* · [rust.ts:4–8](../../../../../packages/create-vibestack/src/skeletons/rust.ts#L4-L8)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **packageName** | text | required, read-only |
| **genCrateName** | text | required, read-only |
| **displayName** | text | optional, read-only |

## Behavior

### `RUST_TOOLCHAIN_TOML`

*Returns `"[toolchain]\nchannel = \"stable\"\ncomponents = [\"clippy\", \"rustfmt\"]\n"`.*

Sets the rust toolchain toml (`RUST_TOOLCHAIN_TOML`) to ``[toolchain] channel = "stable" components = ["clippy", "rustfmt"] ``.

*Source: [rust.ts:10–13](../../../../../packages/create-vibestack/src/skeletons/rust.ts#L10-L13)*

### `RUST_DENY_TOML`

*Returns `"[advisories]\nyanked = \"deny\"\n\n[licenses]\nallow = [\n \"MIT\",\n \"Apache-2.0\",\n \"Apache-2.0 WITH LLVM-exception\",\n \"BSD-2-Clause\",\n \"BSD-3-Clause\",\n \"ISC\",\n \…`.*

Sets the rust deny toml (`RUST_DENY_TOML`) to ``[advisories] yanked = "deny" [licenses] allow = [ "MIT", "Apache-2.0", "Apache-2.0…`.

*Source: [rust.ts:15–37](../../../../../packages/create-vibestack/src/skeletons/rust.ts#L15-L37)*

### `buildRustLintsSection(prefix)`

*Takes `prefix` ("workspace.lints" or "lints"); returns text.*

Returns ``[${prefix}.rust] unsafe_code = "forbid" [${prefix}.clippy] unwrap_used = "deny" expect_u…`.

*Source: [rust.ts:39–54](../../../../../packages/create-vibestack/src/skeletons/rust.ts#L39-L54)*

### `buildRustWorkspaceCargoHeader(members, resolver?)`

*Takes `members` (list of text) and optional `resolver` ("2" or "3"); returns text.*

Joins `members.map((member) => JSON.stringify(member))` with ", ", then returns ``[workspace] members = [${memberList}] resolver = "${resolver}" ${buildRustLintsSection("…`.

*Source: [rust.ts:56–72](../../../../../packages/create-vibestack/src/skeletons/rust.ts#L56-L72)*

### `buildRustCounterCargoToml(options)`

*Takes `options` (`RustCounterFilesOptions`); returns text.*

Returns ``${buildRustWorkspaceCargoHeader(["gen"])} [package] name = "${options.packageName}" vers…`.

*Source: [rust.ts:74–89](../../../../../packages/create-vibestack/src/skeletons/rust.ts#L74-L89)*

### `buildRustCounterLibRs(genCrateName)`

*Takes `genCrateName` (text); returns text.*

Returns ``#![forbid(unsafe_code)] // spec/counter/index.md, "Story: Count up" use core::convert::I…`.

*Source: [rust.ts:91–134](../../../../../packages/create-vibestack/src/skeletons/rust.ts#L91-L134)*

### `buildRustCounterDriverRs(packageName, genCrateName)`

*Takes `packageName` (text) and `genCrateName` (text); returns text.*

Returns ``#![forbid(unsafe_code)] // spec/counter/index.md, "Story: Count up" use core::convert::I…`.

*Source: [rust.ts:136–231](../../../../../packages/create-vibestack/src/skeletons/rust.ts#L136-L231)*

### `buildRustCounterTestRs(packageName)`

*Takes `packageName` (text); returns text.*

Returns ``// spec/counter/index.md, "Story: Count up" use ${packageName}::CounterService; #[test] …`.

*Source: [rust.ts:233–256](../../../../../packages/create-vibestack/src/skeletons/rust.ts#L233-L256)*

### `scaffoldRust(plan)`

*Takes `plan` (`ScaffoldPlan`).*

Calls `toIdent(plan.projectName)`, sets the gen crate name to "vs_spec_gen", and calls `writeFiles(plan.targetDir, { ".gitignore": `${DEFAULT_GITIGNORE}target/\n`, ".github/wo…`.

*Source: [rust.ts:258–327](../../../../../packages/create-vibestack/src/skeletons/rust.ts#L258-L327)*
