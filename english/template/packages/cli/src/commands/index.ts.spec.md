# index.ts

*Source: [template/packages/cli/src/commands/index.ts](../../../../../../template/packages/cli/src/commands/index.ts) · TypeScript · rev `1ab752647e13`*

## Behavior

### `deployCommand`

*Returns `RegisteredCommand`.*

Calls `defineLazyCommand({ name: "deploy", summary: "Plan, deploy, verify, or destroy Cloudfla…` (as `deployCommand`).

*Source: [index.ts:4–32](../../../../../../template/packages/cli/src/commands/index.ts#L4-L32)*

### `deviceCommand`

*Returns `RegisteredCommand`.*

Calls `defineLazyCommand({ name: "device", summary: "Serve the app on the local network with h…` (as `deviceCommand`).

*Source: [index.ts:34–75](../../../../../../template/packages/cli/src/commands/index.ts#L34-L75)*

### `emulateCommand`

*Returns `RegisteredCommand`.*

Calls `defineLazyCommand({ name: "emulate", summary: "Audit and manage emulators, discover web…` (as `emulateCommand`).

*Source: [index.ts:77–142](../../../../../../template/packages/cli/src/commands/index.ts#L77-L142)*

### `qaCommand`

*Returns `RegisteredCommand`.*

Calls `defineLazyCommand({ name: "qa", summary: "Plan, run, record, or inspect cached story-dr…` (as `qaCommand`).

*Source: [index.ts:144–191](../../../../../../template/packages/cli/src/commands/index.ts#L144-L191)*

### `commands`

*Returns `readonly RegisteredCommand[]`.*

Computes `commands` as `[ statusCommand, deployCommand, deviceCommand, emulateCommand, qaCommand, ]`.

*Source: [index.ts:193–199](../../../../../../template/packages/cli/src/commands/index.ts#L193-L199)*
