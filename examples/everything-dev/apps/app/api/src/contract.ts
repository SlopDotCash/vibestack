// spec/counter/index.md, "oRPC procedures and UI mount route"
import { oc } from "@orpc/contract";
import { StandardJsonSchemas, StandardSchemas } from "../gen/counter.effect.ts";

export const counterContract = {
  counter: {
    get: oc.output(StandardSchemas.State),
    increment: oc.input(StandardSchemas.Event).output(StandardSchemas.State),
    decrement: oc.input(StandardSchemas.Event).output(StandardSchemas.State),
    reset: oc.output(StandardSchemas.State),
  },
} as const;

export const openApiSchemas = StandardJsonSchemas;
