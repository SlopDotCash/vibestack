# App.tsx

*Source: [apps/site/src/App.tsx](../../../../apps/site/src/App.tsx) · TypeScript · rev `3541141029b8`*

## Overview

```mermaid
flowchart LR
    HeroPromptPicker["HeroPromptPicker"]
    CopyMark["CopyMark"]
    AgentMark["AgentMark"]
    App["App"]
    HeroPromptPicker --> CopyMark
    HeroPromptPicker --> AgentMark
    App --> HeroPromptPicker
```

## Behavior

### `CopyMark(copied)`

*Accepts props `copied` (yes/no flag).*

Renders a layout, with conditional content.

*Source: [App.tsx:16–33](../../../../apps/site/src/App.tsx#L16-L33)*

### `AGENT_FILL_PATHS`

| Key | Value |
| :--- | :--- |
| `chatgpt` | "M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1… |
| `claude` | "M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-… |
| `grok` | "M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.… |
| `cursor` | "M22.106 5.68L12.5.135a.998.998 0 00-.998 0L1.893 5.68a.84.84 0 00-… |

*Source: [App.tsx:35–44](../../../../apps/site/src/App.tsx#L35-L44)*

### `AgentMark(id)`

*Accepts props `id` (`AgentLauncherId`).*

If the ID is "muse", renders a layout, then renders a layout.

*Source: [App.tsx:46–66](../../../../apps/site/src/App.tsx#L46-L66)*

### `HeroPromptPicker()`

```mermaid
flowchart TD
    s1(["HeroPromptPicker"])
    s2["tracks UI state modeId (initially new)"]
    s1 --> s2
    s3["tracks UI state copiedMode (initially null)"]
    s2 --> s3
    s4["keeps a mutable reference tabRef across rende…"]
    s3 --> s4
    s5["takes the larger of 0 and AGENT_PROMPTS.findI…"]
    s4 --> s5
    s6["Set active prompt"]
    s5 --> s6
    s7["Set is copied"]
    s6 --> s7
    s8["Set selectMode(id)"]
    s7 --> s8
    s9["Set onTabKeyDown(event)"]
    s8 --> s9
    s10["Set copyPrompt()"]
    s9 --> s10
    s11["renders a Project mode layout, composed of Bu…"]
    s10 --> s11
```

- Tracks UI state `modeId` (initially `"new"`).
- Tracks UI state `copiedMode` (initially `null`).
- Keeps a mutable reference `tabRef` across renders (starting at `{}`).
- Takes the larger of `0` and `AGENT_PROMPTS.findIndex((item) => item.id === m…`.
- Sets the active prompt to the entry for the active index in AGENT_PROMPTS (falling back to the first item in the agent prompts).
- Sets the is copied to whether the copied mode is the active prompt's ID.
- Helper **`selectMode(id)`** — Calls `setModeId(id)`, then calls `setCopiedMode(null)`.
- Helper **`onTabKeyDown(event)`:**
  - Sets the last to `AGENT_PROMPTS.length - 1`.
  - Sets the next index to nothing (`undefined`).
  - When the event's key is "ArrowRight":
    - Updates the next index to whether the active index is `last ? 0 : activeIndex + 1`.
  - Otherwise:
    - When the event's key is "ArrowLeft":
      - Updates the next index to whether the active index is `0 ? last : activeIndex - 1`.
    - Otherwise:
      - When the event's key is "Home":
        - Updates the next index to 0.
      - Otherwise:
        - If the event's key is "End", updates the next index to the last.
  - Returns if the next index is missing.
  - Sets the next prompt to the entry for the next index in AGENT_PROMPTS.
  - Returns if the next prompt is missing.
  - Calls `event.preventDefault()`.
  - Calls `selectMode(nextPrompt.id)`.
  - Calls `tabRef.current[nextPrompt.id]?.focus()`.
- Helper **`copyPrompt()`:**
  - Sets the clipboard to the navigator's clipboard.
  - Returns if the clipboard is missing.
  - Tries the following:
    - Awaits `clipboard.writeText(activePrompt.prompt)`.
    - Calls `setCopiedMode(activePrompt.id)`.
    On failure:
      - Returns.
- Renders a "Project mode" layout, composed of `Button`, `CopyMark`, `AgentMark`, iterating over `AGENT_PROMPTS` and `AGENT_LAUNCHERS`.

*Source: [App.tsx:68–204](../../../../apps/site/src/App.tsx#L68-L204)*

### `App()`

Renders a "Ship apps. Not slop." view, composed of `SiteHeader`, `HeroPromptPicker`, `ExplainerVideo`, `StudioWindow`, `StackFooter`.

*Source: [App.tsx:206–247](../../../../apps/site/src/App.tsx#L206-L247)*
