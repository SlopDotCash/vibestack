# witness-source.ts

*Source: [packages/vibestack/src/witness-source.ts](../../../../packages/vibestack/src/witness-source.ts) · TypeScript · rev `e6bbf603911e`*

## Overview

```mermaid
flowchart LR
    parserRuntime["parserRuntime"]
    ParserRuntime["ParserRuntime"]
    ordinarySource["ordinarySource"]
    parserRuntime --> ParserRuntime
    ordinarySource --> parserRuntime
```

## Data Shapes & Contracts

### `ParserRuntime` *(Data Shape)* · [witness-source.ts:10–13](../../../../packages/vibestack/src/witness-source.ts#L10-L13)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **CharStreams** | `{ fromString(text: string): ConstructorParameters<typeof QuintLexer>[0]…` | required |
| **CommonTokenStream** | `new (lexer: QuintLexer) => Tokens` | required |

### `Span` *(Data Shape)* · [witness-source.ts:15–20](../../../../packages/vibestack/src/witness-source.ts#L15-L20)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **begin** | number | required |
| **end** | number | required |
| **firstToken** | number | required |
| **lastToken** | number | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Tokens`** | type | `ConstructorParameters<typeof QuintParser>[0] & { fill(): void; getTokens(): ReturnType<QuintLexer["nextToken"]>[]; }` | [witness-source.ts:5–8](../../../../packages/vibestack/src/witness-source.ts#L5-L8) |

## Behavior

### `parserRuntime()`

*Returns `ParserRuntime`.*

- When the cached runtime is missing:
  - Calls `createRequire(import.meta.resolve("@informalsystems/quint/package.json"))`.
  - Updates the cached runtime to `quintRequire("antlr4ts") as ParserRuntime`.
- Returns the cached runtime.

*Source: [witness-source.ts:23–29](../../../../packages/vibestack/src/witness-source.ts#L23-L29)*

### `ordinarySource(source, module, guides)`

*Accepts props `source` (text), `module` (text), and `guides` (list of text); returns optional text.*

```mermaid
flowchart TD
    s1(["ordinarySource"])
    s2["Set wanted"]
    s1 --> s2
    s3{"the wanted's size is missing or the wanted'…?"}
    s2 --> s3
    s4["Return void"]
    s3 -- "Yes" --> s4
    s5["parserRuntime()"]
    s3 --> s5
    s6["Set recovered"]
    s5 --> s6
    s7["Set errors"]
    s6 --> s7
    s8["Set lexer"]
    s7 --> s8
    s9["lexer.removeErrorListeners()"]
    s8 --> s9
    s10["lexer.addErrorListener(errors)"]
    s9 --> s10
    s11["Set tokens"]
    s10 --> s11
    s12["Set parser"]
    s11 --> s12
    s13["parser.removeErrorListeners()"]
    s12 --> s13
    s14["parser.addErrorListener(errors)"]
    s13 --> s14
    s15["parser.modules().module()"]
    s14 --> s15
    s16["tokens.fill()"]
    s15 --> s16
    s17["Set own"]
    s16 --> s17
    s18{"the recovered exists or the modules' length…?"}
    s17 --> s18
    s19["Return void"]
    s18 -- "Yes" --> s19
    s20["Set offset"]
    s18 --> s20
    s21["Set utf16"]
    s20 --> s21
    s22["For each character in source"]
    s21 --> s22
    s23["Set spans"]
    s22 --> s23
    s24["Set found"]
    s23 --> s24
    s25["For each documented in own.documentedDeclarat…"]
    s24 --> s25
```

- Sets the wanted to `new Set(guides)`.
- Returns if the wanted's size is missing or the wanted's size is not the guides' length or `guides.some((name) => !/^\w+$/.test(name))`.
- Calls `parserRuntime()`.
- Sets the recovered to false.
- Sets the errors to `{ syntaxError() { recovered = true; } }`.
- Sets the lexer to `new QuintLexer(CharStreams.fromString(source))`.
- Calls `lexer.removeErrorListeners()`.
- Calls `lexer.addErrorListener(errors)`.
- Sets the tokens to `new CommonTokenStream(lexer)`.
- Sets the parser to `new QuintParser(tokens)`.
- Calls `parser.removeErrorListeners()`.
- Calls `parser.addErrorListener(errors)`.
- Calls `parser.modules().module()`.
- Calls `tokens.fill()`.
- Sets the own to the first item in the modules.
- Returns if the recovered exists or the modules' length is not 1 or the own is missing or `own.qualId().text` is not the module.
- Sets the offset to 0.
- Sets the utf16 to `[offset]`.
- Walks through each character in the source:
  - Appends `offset += character.length` to the utf16.
- Sets the spans to an empty list.
- Sets the found to `new Set<string>()`.
- Walks through each documented in `own.documentedDeclaration()`:
  - Calls `documented.declaration()`.
  - When `declaration instanceof OperContext`:
    - Calls `declaration.operDef()`.
    - When `op instanceof AnnotatedOperDefContext` or `op instanceof DeprecatedOperDefContext`:
      - Sets the name to `op.normalCallName().text`.
      - When the wanted already contains the name:
        - Returns if `documented.DOCCOMMENT().length` or the found already contains the name or `op.qualifier().text` is not "pureval" or `!op.expr()` or the op's stop is missing.
        - Sets the begin to `utf16[declaration.start.startIndex]`.
        - Sets the end to `utf16[op.stop.stopIndex + 1]`.
        - Returns if the begin is missing or the end is missing or the end is at most the begin or `(spans.at(-1)?.end ?? 0)` exceeds the begin.
        - Adds the name to the found.
        - Appends an object containing `begin` and `firstToken` to the spans.
- Returns if the found's size is not the wanted's size.
- Sets the mentions guide to `new RegExp(`\\b(?:${guides.join("|")})\\b`)`.
- Sets the ignored to `new Set([QuintLexer.STRING, QuintLexer.DOCCOMMENT, QuintLexer.LINE_COMMENT, QuintLe…`.
- Walks through each token in `tokens.getTokens()`:
  - If `!(ignored.has(token.type) || !token.text || !mentionsGuide.test(token.text))`, returns if `!spans.some(({ firstToken, lastToken }) => token.tokenIndex >= firstToken && token.tokenIndex <= lastToken)`.
- Sets the cursor to 0.
- Sets the projected to "".
- Walks through each item in the spans:
  - Updates `projected += source.slice(cursor, begin) + source.slice(begin, end).repl…`.
  - Updates the cursor to the end.
- Returns `projected + source.slice(cursor)`.

*Source: [witness-source.ts:31–84](../../../../packages/vibestack/src/witness-source.ts#L31-L84)*
