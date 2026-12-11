// spec/counter/index.md, "oRPC procedures and UI mount route"
import { assertEveryMounts, EVERY_ENDPOINTS, EVERY_MOUNTS } from "./api/gen/counter.kinds.ts";
import { counterMount } from "./api/gen/counter.ts";
import { counterContract, openApiSchemas } from "./api/src/contract.ts";

export const bosApp = {
  id: "everything-dev",
  apiDir: "./api",
  uiDir: "./ui",
  mounts: assertEveryMounts([{ route: counterMount.route, plugin: counterMount.plugin, auth: counterMount.auth }]),
  endpoints: EVERY_ENDPOINTS,
  declaredMounts: EVERY_MOUNTS,
  contract: counterContract,
  openApiSchemas,
  devSecrets: ["AUDIT_WEBHOOK_TOKEN"],
} as const;
