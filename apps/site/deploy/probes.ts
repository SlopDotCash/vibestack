import type { EndpointCheck } from "vibestack/alchemy";

export const SITE_PROBES: readonly EndpointCheck[] = [
  { path: "/", expectedStatus: 200, bodyIncludes: ["Vibestack"] },
  { path: "/SKILL.md", expectedStatus: 200, bodyIncludes: ["Vibestack"] },
  { path: "/docs", expectedStatus: 200, bodyIncludes: ["<title>What it is · Vibestack docs</title>"] },
  { path: "/docs/how-it-works", expectedStatus: 200, bodyIncludes: ["<title>How it works · Vibestack docs</title>", "examples/order/spec/index.md"] },
  { path: "/docs/spec/writing-a-spec", expectedStatus: 200, bodyIncludes: ["<title>Writing a spec · Vibestack docs</title>"] },
];
