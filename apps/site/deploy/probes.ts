import { existsSync } from "node:fs";
import path from "node:path";
import type { EndpointCheck } from "vibestack/alchemy";
import { routeOf } from "../src/docs/reference-inputs.ts";

const reference = existsSync(path.resolve(import.meta.dirname, "../.cache/checkout-evidence.json"))
  || existsSync(path.resolve(import.meta.dirname, "../dist/docs/reference.html"));
const app = routeOf("template/apps/app/src/App.tsx#App");
const typed = routeOf("template/apps/app/src/greeter.vibe#typed");

export const SITE_PROBES: readonly EndpointCheck[] = [
  {
    path: "/",
    expectedStatus: 200,
    expectedHeaders: { "x-content-type-options": "nosniff", "x-frame-options": "DENY" },
    bodyIncludes: ["Vibestack", "Ship apps. Not slop."],
  },
  { path: "/SKILL.md", expectedStatus: 200, bodyIncludes: ["Vibestack"] },
  {
    path: "/sitemap.xml",
    expectedStatus: 200,
    expectedHeaders: { "content-type": /^text\/xml/ },
    bodyIncludes: ["https://vibestack.fun/", "<urlset"],
  },
  {
    path: "/llms.txt",
    expectedStatus: 200,
    expectedHeaders: { "content-type": /^text\/plain/ },
    bodyIncludes: ["# Vibestack", "https://vibestack.fun/SKILL.md"],
  },
  {
    path: "/docs",
    expectedStatus: 200,
    expectedHeaders: { "x-content-type-options": "nosniff" },
    bodyIncludes: ["<title>What it is · Vibestack docs</title>", ...(reference ? ['href="/docs/reference"', 'href="/docs/reference/components"'] : [])],
  },
  ...(reference ? [
    { path: "/docs/reference", expectedStatus: 200, bodyIncludes: ["<title>Source reference · Vibestack docs</title>", "Find a declaration", "Trace a checkout"] },
    { path: "/docs/reference/components", expectedStatus: 200, bodyIncludes: ["<title>Components · Vibestack docs</title>", "Component examples"] },
    { path: "/docs/reference/checkout", expectedStatus: 200, bodyIncludes: ["<title>Order checkout · Vibestack docs</title>"] },
    { path: app, expectedStatus: 200, bodyIncludes: ["TSX · FunctionDeclaration", 'href="' + typed + '"'] },
    { path: typed, expectedStatus: 200, bodyIncludes: ["VibeLang · FunctionDeclaration", 'href="' + app + '"', "Referenced by"] },
  ] : []),
  { path: "/docs/how-it-works", expectedStatus: 200, bodyIncludes: ["<title>How it works · Vibestack docs</title>", "examples/order/spec/index.md"] },
  { path: "/docs/spec/writing-a-spec", expectedStatus: 200, bodyIncludes: ["<title>Writing a spec · Vibestack docs</title>"] },
  { path: "/docs/no-such-page", expectedStatus: 404, bodyIncludes: ["<title>Not found · Vibestack</title>", "Page not found"] },
];
