# Module Specification: `witness-source.ts`

- **Source:** `packages/vibestack/src/witness-source.ts` (TypeScript, rev `e6bbf603911e`)
- **Coverage:** 5 explained · 1 partial · 0 opaque (6 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `Tokens` | ConstructorParameters<typeof QuintParser>[0] & { fill(): void; getTokens(): ReturnType<QuintLexer["nextToken"]>[]; } | `witness-source.ts:L5-L8` |
| interface | `ParserRuntime` | `CharStreams: { fromString(text: string): ConstructorParameters<typeof QuintLexer>[0]…`, `CommonTokenStream: new (lexer: QuintLexer) => Tokens` | `witness-source.ts:L10-L13` |
| interface | `Span` | `begin: number`, `end: number`, `firstToken: number`, `lastToken: number` | `witness-source.ts:L15-L20` |

## Behaviors

### `parserRuntime` (function)

- **Contract (declared/inferred):** Returns `ParserRuntime`

**Execution sequence:**
1. **If** `!cachedRuntime`:
   1. Stores as `quintRequire`: Calls `createRequire(import.meta.resolve("@informalsystems/quint/package.json"))`.
   2. Mutates state: cachedRuntime = quintRequire("antlr4ts") as ParserRuntime.
2. Returns `cachedRuntime`.

<details>
<summary>Details & Provenance (`witness-source.ts:L23-L29`, status: explained)</summary>

- Raw return type: `ParserRuntime`
- Source span: `packages/vibestack/src/witness-source.ts:23-29` (offsets `737..995`, hash `9686ace719e9`)

</details>

### `ordinarySource` (exported function)

- **Inputs:** `{ source, module, guides }: { source: string; module: string; guides: reado…`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `wanted` to `new Set(guides)`.
2. **If** `!wanted.size || wanted.size !== guides.length || guides.some((name) => !/^\w+$/…`:
   1. Returns `void`.
3. Stores as `{ CharStreams, CommonTokenStream }`: Calls `parserRuntime()`.
4. Sets `recovered` to `false`.
5. Sets `errors` to `{ syntaxError() { recovered = true; } }`.
6. Sets `lexer` to `new QuintLexer(CharStreams.fromString(source))`.
7. Calls `lexer.removeErrorListeners()`.
8. Calls `lexer.addErrorListener(errors)`.
9. Sets `tokens` to `new CommonTokenStream(lexer)`.
10. Sets `parser` to `new QuintParser(tokens)`.
11. Calls `parser.removeErrorListeners()`.
12. Calls `parser.addErrorListener(errors)`.
13. Stores as `modules`: Calls `parser.modules().module()`.
14. Calls `tokens.fill()`.
15. Sets `own` to `modules[0]`.
16. **If** `recovered || modules.length !== 1 || !own || own.qualId().text !== module`:
   1. Returns `void`.
17. Sets `offset` to `0`.
18. Sets `utf16` to `[offset]`.
19. **Loops (for-of)** over `const character of source`:
   1. Calls `utf16.push(offset += character.length)`.
20. Sets `spans` to `[]`.
21. Sets `found` to `new Set<string>()`.
22. **Loops (for-of)** over `const documented of own.documentedDeclaration()`:
   1. Stores as `declaration`: Calls `documented.declaration()`.
   2. **If** `!(declaration instanceof OperContext)`:
      1. **[Opaque expression]** `continue;` (`witness-source.ts:L56`).
   3. Stores as `op`: Calls `declaration.operDef()`.
   4. **If** `!(op instanceof AnnotatedOperDefContext || op instanceof DeprecatedOperDefConte…`:
      1. **[Opaque expression]** `continue;` (`witness-source.ts:L58`).
   5. Sets `name` to `op.normalCallName().text`.
   6. **If** `!wanted.has(name)`:
      1. **[Opaque expression]** `continue;` (`witness-source.ts:L60`).
   7. **If** `documented.DOCCOMMENT().length || found.has(name) || op.qualifier().text !== "p…`:
      1. Returns `void`.
   8. Sets `begin` to `utf16[declaration.start.startIndex]`.
   9. Sets `end` to `utf16[op.stop.stopIndex + 1]`.
   10. **If** `begin === undefined || end === undefined || end <= begin || (spans.at(-1)?.end …`:
      1. Returns `void`.
   11. Calls `found.add(name)`.
   12. Calls `spans.push({ begin, end, firstToken: declaration.start.tokenIndex, lastToken: op.stop.t…`.
23. **If** `found.size !== wanted.size`:
   1. Returns `void`.
24. Sets `mentionsGuide` to `new RegExp(`\\b(?:${guides.join("|")})\\b`)`.
25. Sets `ignored` to `new Set([QuintLexer.STRING, QuintLexer.DOCCOMMENT, QuintLexer.LINE_COMMENT, QuintLe…`.
26. **Loops (for-of)** over `const token of tokens.getTokens()`:
   1. **If** `ignored.has(token.type) || !token.text || !mentionsGuide.test(token.text)`:
      1. **[Opaque expression]** `continue;` (`witness-source.ts:L73`).
   2. **If** `!spans.some(({ firstToken, lastToken }) => token.tokenIndex >= firstToken && to…`:
      1. Returns `void`.
27. Sets `cursor` to `0`.
28. Sets `projected` to `""`.
29. **Loops (for-of)** over `const { begin, end } of spans`:
   1. Mutates state: projected += source.slice(cursor, begin) + source.slice(begin, end).repl….
   2. Mutates state: cursor = end.
30. Returns `projected + source.slice(cursor)`.

<details>
<summary>Details & Provenance (`witness-source.ts:L31-L84`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/witness-source.ts:31-84` (offsets `997..3668`, hash `53a774378b96`)

</details>
