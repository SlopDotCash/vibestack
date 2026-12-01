---
name: worktrees
description: Create, find and clean up git worktrees and the leftovers agents keep. Use before starting parallel work in a worktree, after a pull request merges, at the end of a session, and whenever the disk is filling up.
---

# Worktrees

Every worktree of a repository is listed in `.worktrees.json` at the main
worktree's root, ignored by git: its path, branch, base, creation time,
purpose and the agent that made it. `git worktree list` is the truth; each
`vibestack worktrees` or `vibestack clean` adopts a worktree the registry
lacks and drops one git no longer has. Both are commands of the `vibestack`
tool: run them as `pnpm exec vibestack …`, adding `--json` for a script.

## When

| When | Run |
|---|---|
| Before parallel work | `vibestack worktrees`, to reuse a worktree that fits; else `vibestack worktrees add <name> --purpose "<what it is for>"` |
| Working in a worktree made some other way | `vibestack worktrees note <path> "<what it is for>"` |
| After a pull request merges | `git fetch --prune`, then `vibestack clean` and `vibestack clean --apply` |
| At the end of a session | `vibestack clean`, and say in your report what it can reclaim |
| The disk is filling up | `vibestack clean --idle --orphans`; read every line before adding `--apply` |

## Classes

`vibestack clean` gives each worktree one class and removes only `prunable`
and `integrated` by default: `idle` with `--idle`, and the agents' orphans
with `--orphans`. It never removes the main worktree, the one it runs in, a
locked one (an agent holds it), one with uncommitted or untracked changes, or
one used in the last hour.

| Class | Means | Removed |
|---|---|---|
| `prunable` | its directory is gone | by default, with `git worktree prune` |
| `integrated` | its head is in the base branch: merged, cherry-picked, squashed (merging it changes nothing), or a merged pull request's head | by default, with `git worktree remove`, and its branch |
| `idle` | clean, every commit pushed, untouched for 14 days (`--days`) | with `--idle`; the branch stays |
| `gone` | its upstream was deleted but its commits are not in the base | never: read it and decide |
| `orphans` | a directory under `~/.codex/worktrees`, `~/.gemini/antigravity/worktrees`, `<repo>/.claude/worktrees` or `<repo>/.worktrees` whose repository no longer exists | with `--orphans` |

The last part of its output is what else fills the disk on this machine
(transcripts, sessions, emulator images, caches), each with the command that
frees it. `vibestack clean` deletes none of them; tell the user what they take.

## Habits

- Create a worktree with `vibestack worktrees add`, or in your agent's own
  place (`claude --worktree`, Codex's worktrees). Never in `/tmp` or a
  session's scratch directory: it is lost on reboot and leaves git a dead
  entry.
- Give each worktree a purpose, so whoever finds it knows whether it is done.
- Never `rm -rf` a worktree. `git worktree remove` refuses one with changes;
  `vibestack clean --apply` uses it.
- Remove your worktree once its pull request merges.
- `vibestack doctor` counts the stale worktrees; zero is the goal.
