// spec/counter/index.md, "oRPC procedures and UI mount route"
import { oc } from "@orpc/contract";
import { StandardJsonSchemas, StandardSchemas } from "../gen/counter.effect.ts";
import * as counter from "../gen/counter.ts";
import { bindEveryEndpoints, EVERY_ENDPOINTS, EVERY_MOUNTS } from "../gen/counter.kinds.ts";

export const counterProcedures = bindEveryEndpoints({
  [counter.getEndpoint.procedure]: oc.output(StandardSchemas.State),
  [counter.incrementEndpoint.procedure]: oc.input(StandardSchemas.Event).output(StandardSchemas.State),
  [counter.decrementEndpoint.procedure]: oc.input(StandardSchemas.Event).output(StandardSchemas.State),
  [counter.resetEndpoint.procedure]: oc.output(StandardSchemas.State),
});

export const counterContract = {
  counter: {
    get: counterProcedures[counter.getEndpoint.procedure],
    increment: counterProcedures[counter.incrementEndpoint.procedure],
    decrement: counterProcedures[counter.decrementEndpoint.procedure],
    reset: counterProcedures[counter.resetEndpoint.procedure],
  },
} as const;

export { EVERY_ENDPOINTS, EVERY_MOUNTS };
export const openApiSchemas = StandardJsonSchemas;
