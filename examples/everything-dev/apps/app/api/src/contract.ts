// spec/counter/index.md, "oRPC procedures and UI mount route"
import { oc } from "@orpc/contract";
import { StandardJsonSchemas, StandardSchemas } from "../gen/counter.effect.ts";
import { bindEveryEndpoints, EVERY_ENDPOINTS, EVERY_MOUNTS } from "../gen/counter.kinds.ts";

export const counterProcedures = bindEveryEndpoints({
  "counter.get": oc.output(StandardSchemas.State),
  "counter.increment": oc.input(StandardSchemas.Event).output(StandardSchemas.State),
  "counter.decrement": oc.input(StandardSchemas.Event).output(StandardSchemas.State),
  "counter.reset": oc.output(StandardSchemas.State),
});

export const counterContract = {
  counter: {
    get: counterProcedures["counter.get"],
    increment: counterProcedures["counter.increment"],
    decrement: counterProcedures["counter.decrement"],
    reset: counterProcedures["counter.reset"],
  },
} as const;

export { EVERY_ENDPOINTS, EVERY_MOUNTS };
export const openApiSchemas = StandardJsonSchemas;
