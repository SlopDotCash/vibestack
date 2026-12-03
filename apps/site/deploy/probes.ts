import type { EndpointCheck } from "vibestack/alchemy";

export const SITE_PROBES: readonly EndpointCheck[] = [
  {
    path: "/",
    expectedStatus: 200,
    expectedHeaders: { "x-content-type-options": "nosniff", "x-frame-options": "DENY" },
    bodyIncludes: ["Vibestack", "Ship apps. Not slop."],
  },
  { path: "/SKILL.md", expectedStatus: 200, bodyIncludes: ["Vibestack"] },
  {
    path: "/docs",
    expectedStatus: 200,
    expectedHeaders: { "x-content-type-options": "nosniff" },
    bodyIncludes: ["<title>What it is · Vibestack docs</title>"],
  },
  { path: "/docs/how-it-works", expectedStatus: 200, bodyIncludes: ["<title>How it works · Vibestack docs</title>", "examples/order/spec/index.md"] },
  { path: "/docs/spec/writing-a-spec", expectedStatus: 200, bodyIncludes: ["<title>Writing a spec · Vibestack docs</title>"] },
  { path: "/docs/no-such-page", expectedStatus: 404, bodyIncludes: ["<title>Not found · Vibestack</title>", "Page not found"] },
];
