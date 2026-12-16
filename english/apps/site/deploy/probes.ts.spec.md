# probes.ts

*Source: [apps/site/deploy/probes.ts](../../../../apps/site/deploy/probes.ts) · TypeScript · rev `f15f7f1d1ee5`*

## Behavior

### `SITE_PROBES`

| path | expected status | expected headers | body includes |
| :--- | :--- | :--- | :--- |
| "/" | 200 | { "x-content-type-options": "nosniff", "x-frame… | ["Vibestack", "Ship apps. Not slop."] |
| "/SKILL.md" | 200 | — | ["Vibestack"] |
| "/docs" | 200 | { "x-content-type-options": "nosniff" } | ["<title>What it is · Vibestack docs</title>"] |
| "/docs/how-it-works" | 200 | — | ["<title>How it works · Vibestack docs</title>"… |
| "/docs/spec/writing-a-spec" | 200 | — | ["<title>Writing a spec · Vibestack docs</title… |
| "/docs/no-such-page" | 404 | — | ["<title>Not found · Vibestack</title>", "Page … |

*Source: [probes.ts:3–20](../../../../apps/site/deploy/probes.ts#L3-L20)*
