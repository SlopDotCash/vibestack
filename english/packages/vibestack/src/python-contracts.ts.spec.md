# python-contracts.ts

*Source: [packages/vibestack/src/python-contracts.ts](../../../../packages/vibestack/src/python-contracts.ts) · TypeScript · rev `7c148d78f53d`*

## Data Shapes & Contracts

### `PythonContract` *(Data Shape)* · [python-contracts.ts:6–12](../../../../packages/vibestack/src/python-contracts.ts#L6-L12)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dfy** | text | required |
| **lines** | list of text | required |
| **requires** | number | required |
| **crosshair** | text | required |
| **clauses** | list of `[number, number, boolean]` | required |

## Behavior

### `hasPythonDirective(bytes)`

*Takes `bytes` (`Buffer`); returns yes/no flag.*

Returns whether `bytes.includes("#@")` or `bytes.includes("# @")`.

*Source: [python-contracts.ts:14–16](../../../../packages/vibestack/src/python-contracts.ts#L14-L16)*

### `pythonContract(root, owner, file, code)`

*Takes `root` (text), `owner` (text), `file` (text), and `code` (text); returns optional `PythonContract`.*

```mermaid
flowchart TD
    s1(["pythonContract"])
    s2["Set win"]
    s1 --> s2
    s3["[owner, root].flatMap((dir) = [python3, pytho…"]
    s2 --> s3
    s4["Set python"]
    s3 --> s4
    s5{"the python is missing?"}
    s4 --> s5
    s6["Fail: an error (${file}: Python 3 is requir…"]
    s5 -- "Yes" --> s6
    s7["spawnSync(python, [-I, -B, -S, -c, lower, pat…"]
    s5 --> s7
    s8{"the run's status is not 0?"}
    s7 --> s8
    s9["Fail: an error (${file}:${run.error?.messag…"]
    s8 -- "Yes" --> s9
    s10["Parses run.stdout as JSON"]
    s8 --> s10
    s11{"the data is not set?"}
    s10 --> s11
    s12["Return undefined"]
    s11 -- "Yes" --> s12
    s13{"the data is missing or the data's dfy is no…?"}
    s11 --> s13
    s14["Fail: an error (${file}: invalid Python con…"]
    s13 -- "Yes" --> s14
    s15(["Return { dfy: data.dfy, lines: data.lines,…"])
    s13 --> s15
```

- Sets the win to process.platform === "win32.
- Calls `[owner, root].flatMap((dir) => ["python3", "python"].map((name) => path.join(dir, ".ven…`.
- Sets the python to `local.find((exe) => fs.existsSync(exe)) ?? onPath("python3") ?? onPath("python")`.
- Throws an error (`${file}: Python 3 is required to parse #@ contracts`) if the python is missing.
- Calls `spawnSync(python, ["-I", "-B", "-S", "-c", lower, path.resolve(root, file)], { cwd: own…`.
- Throws an error (`${file}:${run.error?.message ?? run.stderr.trim()}`) if the run's status is not 0.
- Parses `run.stdout` as JSON.
- Returns nothing (`undefined`) if the data is not set.
- Throws an error (`${file}: invalid Python contract translation`) if the data is missing or the data's dfy is not a string or the data's dfy is missing or the data's lines is not an array or `!data.lines.every((line) => typeof line === "string") |…`.
- Returns an object containing `dfy`, `lines`, `requires`, and `crosshair`.

*Source: [python-contracts.ts:186–205](../../../../packages/vibestack/src/python-contracts.ts#L186-L205)*
