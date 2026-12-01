import type { EndpointCheck } from "vibestack/alchemy";

export const SITE_PROBES: readonly EndpointCheck[] = [
  { path: "/", expectedStatus: 200, bodyIncludes: ["Vibestack"] },
  { path: "/SKILL.md", expectedStatus: 200, bodyIncludes: ["Vibestack"] },
  { path: "/docs", expectedStatus: 200, bodyIncludes: ["Vibestack"] },
  { path: "/docs/spec/writing-a-spec", expectedStatus: 200, bodyIncludes: ["Vibestack"] },
];
