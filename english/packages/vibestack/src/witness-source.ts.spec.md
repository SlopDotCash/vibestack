# witness-source.ts

*Source: [packages/vibestack/src/witness-source.ts](../../../../packages/vibestack/src/witness-source.ts) · TypeScript · rev `e6bbf603911e`*

## Types & Contracts

- **`Tokens`** *(type)* — ConstructorParameters<typeof QuintParser>[0] & { fill(): void; getTokens(): ReturnType<QuintLexer["nextToken"]>[]; } · [witness-source.ts:5–8](../../../../packages/vibestack/src/witness-source.ts#L5-L8)
- **`ParserRuntime`** *(interface)* — `CharStreams: { fromString(text: string): ConstructorParameters<typeof QuintLexer>[0]…`, `CommonTokenStream: new (lexer: QuintLexer) => Tokens` · [witness-source.ts:10–13](../../../../packages/vibestack/src/witness-source.ts#L10-L13)
- **`Span`** *(interface)* — `begin: number`, `end: number`, `firstToken: number`, `lastToken: number` · [witness-source.ts:15–20](../../../../packages/vibestack/src/witness-source.ts#L15-L20)

## Behavior

### `parserRuntime()`

*Returns `ParserRuntime`.*

- **If** `cachedRuntime` is missing or false:
  - Calls `createRequire(import.meta.resolve("@informalsystems/quint/package.json"))` (as `quintRequire`).
  - Updates `cachedRuntime = quintRequire("antlr4ts") as ParserRuntime`.
- Returns `cachedRuntime`.

*Source: [witness-source.ts:23–29](../../../../packages/vibestack/src/witness-source.ts#L23-L29)*

### `ordinarySource(source, module, guides)`

*Accepts props `source` (`string`), `module` (`string`), and `guides` (`readonly string[]`); returns `string | undefined`.*

- Sets `wanted` to `new Set(guides)`.
- Returns if `wanted.size` is missing or false or `wanted.size` is not `guides.length` or `guides.some((name) => !/^\w+$/.test(name))`.
- Calls `parserRuntime()` (as `{ CharStreams, CommonTokenStream }`).
- Sets `recovered` to `false`.
- Sets `errors` to `{ syntaxError() { recovered = true; } }`.
- Sets `lexer` to `new QuintLexer(CharStreams.fromString(source))`.
- Calls `lexer.removeErrorListeners()`.
- Calls `lexer.addErrorListener(errors)`.
- Sets `tokens` to `new CommonTokenStream(lexer)`.
- Sets `parser` to `new QuintParser(tokens)`.
- Calls `parser.removeErrorListeners()`.
- Calls `parser.addErrorListener(errors)`.
- Calls `parser.modules().module()` (as `modules`).
- Calls `tokens.fill()`.
- Sets `own` to `modules[0]`.
- Returns if `recovered` or `modules.length` is not `1` or `own` is missing or false or `own.qualId().text` is not `module`.
- Sets `offset` to `0`.
- Sets `utf16` to `[offset]`.
- **For each `character` in `source`:**
  - Appends `offset += character.length` to `utf16`.
- Sets `spans` to `[]`.
- Sets `found` to `new Set<string>()`.
- **For each `documented` in `own.documentedDeclaration()`:**
  - Calls `documented.declaration()` (as `declaration`).
  - If `!(declaration instanceof OperContext)`, skips to the next iteration.
  - Calls `declaration.operDef()` (as `op`).
  - If `!(op instanceof AnnotatedOperDefContext || op instanceof DeprecatedOperDefContext)`, skips to the next iteration.
  - Sets `name` to `op.normalCallName().text`.
  - If `wanted` does not contain `name`, skips to the next iteration.
  - Returns if `documented.DOCCOMMENT().length` or `found` already contains `name` or `op.qualifier().text` is not "pureval" or `!op.expr()` or `op.stop` is missing or false.
  - Sets `begin` to `utf16[declaration.start.startIndex]`.
  - Sets `end` to `utf16[op.stop.stopIndex + 1]`.
  - Returns if `begin` is missing or `end` is missing or `end` is at most `begin` or `(spans.at(-1)?.end ?? 0)` exceeds `begin`.
  - Calls `found.add(name)`.
  - Appends `{ begin, end, firstToken: declaration.start.tokenIndex, las…` to `spans`.
- Returns if `found.size` is not `wanted.size`.
- Sets `mentionsGuide` to `new RegExp(`\\b(?:${guides.join("|")})\\b`)`.
- Sets `ignored` to `new Set([QuintLexer.STRING, QuintLexer.DOCCOMMENT, QuintLexer.LINE_COMMENT, QuintLe…`.
- **For each `token` in `tokens.getTokens()`:**
  - If `ignored` already contains `token.type` or `token.text` is missing or false or `!mentionsGuide.test(token.text)`, skips to the next iteration.
  - Returns if `!spans.some(({ firstToken, lastToken }) => token.tokenIndex >= firstToken && token.tokenIndex <= lastToken)`.
- Sets `cursor` to `0`.
- Sets `projected` to `""`.
- **For each `{ begin, end }` in `spans`:**
  - Updates `projected += source.slice(cursor, begin) + source.slice(begin, end).repl…`.
  - Updates `cursor = end`.
- Returns `projected + source.slice(cursor)`.

*Source: [witness-source.ts:31–84](../../../../packages/vibestack/src/witness-source.ts#L31-L84)*
