# contract.ts

*Source: [examples/everything-dev/apps/app/api/src/contract.ts](../../../../../../../examples/everything-dev/apps/app/api/src/contract.ts) · TypeScript · rev `f76ec9ecfae8`*

## Behavior

### `counterProcedures`

Calls `bindEveryEndpoints({ [counter.getEndpoint.procedure]: oc.output(StandardSchemas.State),…` (as `counterProcedures`).

*Source: [contract.ts:7–12](../../../../../../../examples/everything-dev/apps/app/api/src/contract.ts#L7-L12)*

### `counterContract`

*Returns `{ readonly counter: { readonly get: any; readonly increment: any; readonly decrement: any; readonly reset: any; }; }`.*

Computes `counterContract` as `{ counter: { get: counterProcedures[counter.getEndpoint.procedure], increment: coun…`.

*Source: [contract.ts:14–21](../../../../../../../examples/everything-dev/apps/app/api/src/contract.ts#L14-L21)*

### `openApiSchemas`

Computes `openApiSchemas` as `StandardJsonSchemas`.

*Source: [contract.ts:24](../../../../../../../examples/everything-dev/apps/app/api/src/contract.ts#L24)*
