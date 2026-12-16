# alchemy.run.ts

*Source: [template/alchemy.run.ts](../../template/alchemy.run.ts) · TypeScript · rev `a0379b7493c1`*

## Behavior

### `appDir`

Calls `path.resolve(import.meta.dirname, "apps/app")` (as `appDir`).

*Source: [alchemy.run.ts:17](../../template/alchemy.run.ts#L17)*

### `distDir`

Calls `path.join(appDir, "dist")` (as `distDir`).

*Source: [alchemy.run.ts:18](../../template/alchemy.run.ts#L18)*

### `VerifyApp`

Calls `Alchemy.Action( "VerifyApp", (input: { readonly url: string | undefined; readonly asset…` (as `VerifyApp`).

*Source: [alchemy.run.ts:20–31](../../template/alchemy.run.ts#L20-L31)*
