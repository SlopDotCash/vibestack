# Module Specification: `auth.ts`

- **Source:** `examples/everything-dev/apps/app/api/src/auth.ts` (TypeScript, rev `4f5db89548bf`)
- **Coverage:** 6 explained · 0 partial · 0 opaque (6 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `BetterAuthSession` | readonly `user: { readonly id: string; readonly role?: string \| null; }`, readonly `activeOrganizationRole?: string \| null` | `auth.ts:L5-L11` |
| export interface | `PluginAuthContext` | readonly `session: BetterAuthSession \| null` | `auth.ts:L13-L15` |
| export class | `AuthorizationError` | extends Error | `auth.ts:L17-L25` |

## Behaviors

### `resolveSender` (exported function)

- **Inputs:** `context: PluginAuthContext`
- **Contract (declared/inferred):** Returns `Sender<Role>`

**Execution sequence:**
1. Sets `session` to `context.session`.
2. **If** `!session`:
   1. Returns result of: Calls `authenticated("Anonymous")`.
3. Sets `role` to `session.activeOrganizationRole ?? session.user.role`.
4. **If** `role === "admin" || role === "owner"`:
   1. Returns result of: Calls `authenticated("Admin")`.
5. Returns result of: Calls `authenticated("Member")`.

<details>
<summary>Details & Provenance (`auth.ts:L27-L37`, status: explained)</summary>

- Raw return type: `Sender<Role>`
- Source span: `examples/everything-dev/apps/app/api/src/auth.ts:27-37` (offsets `735..1093`, hash `c611ae3912ec`)

</details>

### `requireMember` (exported function)

- **Inputs:** `context: PluginAuthContext`
- **Contract (declared/inferred):** Returns `Sender<"Member" | "Admin">`

**Execution sequence:**
1. Sets `session` to `context.session`.
2. **If** `!session`:
   1. **Throws** `new AuthorizationError("UNAUTHORIZED", "Verified Better Auth session required.")`.
3. Sets `role` to `session.activeOrganizationRole ?? session.user.role`.
4. Returns `role === "admin" || role === "owner" ? authenticated("Admin") : authenticated("Member")`.

<details>
<summary>Details & Provenance (`auth.ts:L39-L46`, status: explained)</summary>

- Raw return type: `Sender<"Member" | "Admin">`
- Source span: `examples/everything-dev/apps/app/api/src/auth.ts:39-46` (offsets `1095..1499`, hash `86095610cbc8`)

</details>

### `requireAdmin` (exported function)

- **Inputs:** `context: PluginAuthContext`
- **Contract (declared/inferred):** Returns `Sender<"Admin">`

**Execution sequence:**
1. Sets `session` to `context.session`.
2. **If** `!session`:
   1. **Throws** `new AuthorizationError("UNAUTHORIZED", "Verified Better Auth session required.")`.
3. Sets `role` to `session.activeOrganizationRole ?? session.user.role`.
4. **If** `role !== "admin" && role !== "owner"`:
   1. **Throws** `new AuthorizationError("FORBIDDEN", "Admin organization role required.")`.
5. Returns result of: Calls `authenticated("Admin")`.

<details>
<summary>Details & Provenance (`auth.ts:L48-L58`, status: explained)</summary>

- Raw return type: `Sender<"Admin">`
- Source span: `examples/everything-dev/apps/app/api/src/auth.ts:48-58` (offsets `1501..1962`, hash `087509c6df87`)

</details>
