// spec/counter/index.md, "oRPC procedures and UI mount route"
import { counterContract, openApiSchemas } from "./api/src/contract.ts";

export const bosApp = {
  id: "everything-dev",
  apiDir: "./api",
  uiDir: "./ui",
  mounts: [
    {
      route: "/counter",
      plugin: "everything-dev",
      auth: "Authenticated",
    },
  ],
  contract: counterContract,
  openApiSchemas,
  devSecrets: ["AUDIT_WEBHOOK_TOKEN"],
} as const;
