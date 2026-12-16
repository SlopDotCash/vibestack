# Module Specification: `pack-page.ts`

- **Source:** `packages/studio/pack-page.ts` (TypeScript, rev `03d3ce66b2f4`)
- **Coverage:** 4 explained · 0 partial · 1 opaque (5 declarations)

## Behaviors

### `manifest` (function)

- **Inputs:** `page: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `page + ".files.json"`.

<details>
<summary>Details & Provenance (`pack-page.ts:L5`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/pack-page.ts:5-5` (offsets `112..168`, hash `8cef4ce777fe`)

</details>

### `publicFiles` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `fs.readdirSync(root).flatMap((name) => { const file = path.join(root, name); return fs.…`.

<details>
<summary>Details & Provenance (`pack-page.ts:L7-L12`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/pack-page.ts:7-12` (offsets `170..422`, hash `584d5397e841`)

</details>

### `recordPageFiles` (exported function)

- **Inputs:** `page: string`, `bundle: string[]`, `publicDir: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `copied` to `publicDir && fs.existsSync(publicDir) ? publicFiles(publicDir) : []`.
2. Stores as `files`: Calls `[...new Set([...bundle, ...copied])].sort()`.
3. Calls `writeWhole(manifest(page), JSON.stringify(files))`.

<details>
<summary>Details & Provenance (`pack-page.ts:L14-L18`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/pack-page.ts:14-18` (offsets `424..716`, hash `edbc1d462087`)

</details>

### `verifyPageFiles` (exported function)

- **Inputs:** `page: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `files`: Calls `JSON.parse(fs.readFileSync(manifest(page), "utf8"))`.
2. Sets `relativeFile` to `(file: unknown): file is string => typeof file === "string" && !path.win32.parse(fi…`.
3. **If** `!Array.isArray(files) || !files.every(relativeFile) || !files.includes("index.h…`:
   1. **Throws** `new Error("Invalid Studio page build manifest: " + manifest(page))`.
4. Sets `root` to `fs.realpathSync(page) + path.sep`.
5. **Loops (for-of)** over `const file of files`:
   1. Stores as `source`: Calls `fs.realpathSync(path.join(page, file))`.
   2. **If** `!source.startsWith(root)`:
      1. **Throws** `new Error("Studio page file escapes its build directory: " + file)`.
6. Returns `files`.

<details>
<summary>Details & Provenance (`pack-page.ts:L20-L33`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/pack-page.ts:20-33` (offsets `718..1515`, hash `169cbdd6b858`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (import.meta.main) { verifyPageFiles(path.join(import.meta.dirname, "dist/page")); }` (`pack-page.ts:L35-L37`).

<details>
<summary>Details & Provenance (`pack-page.ts:L35-L37`, status: opaque)</summary>

- Source span: `packages/studio/pack-page.ts:35-37` (offsets `1517..1606`, hash `90d206b9738e`)

</details>
