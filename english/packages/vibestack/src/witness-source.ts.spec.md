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

### `ordinarySource({ source, module, guides })`

*Takes `{ source, module, guides }: { source: string; module: string; guides: reado…`; returns `string | undefined`.*

- Computes `wanted` as `new Set(guides)`.
- Returns if `wanted.size` is missing or false or `wanted.size` is not `guides.length` or `guides.some((name) => !/^\w+$/.test(name))`.
- Calls `parserRuntime()` (as `{ CharStreams, CommonTokenStream }`).
- Computes `recovered` as `false`.
- Computes `errors` as `{ syntaxError() { recovered = true; } }`.
- Computes `lexer` as `new QuintLexer(CharStreams.fromString(source))`.
- Calls `lexer.removeErrorListeners()`.
- Calls `lexer.addErrorListener(errors)`.
- Computes `tokens` as `new CommonTokenStream(lexer)`.
- Computes `parser` as `new QuintParser(tokens)`.
- Calls `parser.removeErrorListeners()`.
- Calls `parser.addErrorListener(errors)`.
- Calls `parser.modules().module()` (as `modules`).
- Calls `tokens.fill()`.
- Computes `own` as `modules[0]`.
- Returns if `recovered` or `modules.length` is not `1` or `own` is missing or false or `own.qualId().text` is not `module`.
- Computes `offset` as `0`.
- Computes `utf16` as `[offset]`.
- **For const character of source:**
  - Calls `utf16.push(offset += character.length)`.
- Computes `spans` as `[]`.
- Computes `found` as `new Set<string>()`.
- **For const documented of own.documentedDeclaration():**
  - Calls `documented.declaration()` (as `declaration`).
  - If `!(declaration instanceof OperContext)`, reads `continue;`.
  - Calls `declaration.operDef()` (as `op`).
  - If `!(op instanceof AnnotatedOperDefContext || op instanceof DeprecatedOperDefContext)`, reads `continue;`.
  - Computes `name` as `op.normalCallName().text`.
  - If `wanted` does not contain `name`, reads `continue;`.
  - Returns if `documented.DOCCOMMENT().length` or `found` already contains `name` or `op.qualifier().text` is not "pureval" or `!op.expr()` or `op.stop` is missing or false.
  - Computes `begin` as `utf16[declaration.start.startIndex]`.
  - Computes `end` as `utf16[op.stop.stopIndex + 1]`.
  - Returns if `begin` is missing or `end` is missing or `end` is at most `begin` or `(spans.at(-1)?.end ?? 0)` exceeds `begin`.
  - Calls `found.add(name)`.
  - Calls `spans.push({ begin, end, firstToken: declaration.start.tokenIndex, lastToken: op.stop.t…`.
- Returns if `found.size` is not `wanted.size`.
- Computes `mentionsGuide` as `new RegExp(`\\b(?:${guides.join("|")})\\b`)`.
- Computes `ignored` as `new Set([QuintLexer.STRING, QuintLexer.DOCCOMMENT, QuintLexer.LINE_COMMENT, QuintLe…`.
- **For const token of tokens.getTokens():**
  - If `ignored` already contains `token.type` or `token.text` is missing or false or `!mentionsGuide.test(token.text)`, reads `continue;`.
  - Returns if `!spans.some(({ firstToken, lastToken }) => token.tokenIndex >= firstToken && token.tokenIndex <= lastToken)`.
- Computes `cursor` as `0`.
- Computes `projected` as `""`.
- **For const { begin, end } of spans:**
  - Updates `projected += source.slice(cursor, begin) + source.slice(begin, end).repl…`.
  - Updates `cursor = end`.
- Returns `projected + source.slice(cursor)`.

*Source: [witness-source.ts:31–84](../../../../packages/vibestack/src/witness-source.ts#L31-L84)*
