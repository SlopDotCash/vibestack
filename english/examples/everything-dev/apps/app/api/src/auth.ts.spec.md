# auth.ts

*Source: [examples/everything-dev/apps/app/api/src/auth.ts](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts) · TypeScript · rev `4f5db89548bf`*

## Types & Contracts

- **`BetterAuthSession`** *(interface)* — readonly `user: { readonly id: string; readonly role?: string | null; }`, readonly `activeOrganizationRole?: string | null` · [auth.ts:5–11](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts#L5-L11)
- **`PluginAuthContext`** *(interface)* — readonly `session: BetterAuthSession | null` · [auth.ts:13–15](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts#L13-L15)
- **`AuthorizationError`** *(class)* — extends Error · [auth.ts:17–25](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts#L17-L25)

## Behavior

### `resolveSender(context)`

*Takes `context: PluginAuthContext`; returns `Sender<Role>`.*

- Computes `session` as `context.session`.
- If `session` is missing or false, returns the result of `authenticated("Anonymous")`.
- Computes `role` as `session.activeOrganizationRole ?? session.user.role`.
- If `role` is "admin" or `role` is "owner", returns the result of `authenticated("Admin")`.
- Returns the result of `authenticated("Member")`.

*Source: [auth.ts:27–37](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts#L27-L37)*

### `requireMember(context)`

*Takes `context: PluginAuthContext`; returns `Sender<"Member" | "Admin">`.*

Computes `session` as `context.session`, throws `AuthorizationError` if `session` is missing or false, computes `role` as `session.activeOrganizationRole ?? session.user.role`, and returns `role === "admin" || role === "owner" ? authenticated("Admin") : authenticated("Member")`.

*Source: [auth.ts:39–46](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts#L39-L46)*

### `requireAdmin(context)`

*Takes `context: PluginAuthContext`; returns `Sender<"Admin">`.*

- Computes `session` as `context.session`.
- Throws `AuthorizationError` if `session` is missing or false.
- Computes `role` as `session.activeOrganizationRole ?? session.user.role`.
- Throws `AuthorizationError` if `role` is not "admin" and `role` is not "owner".
- Returns the result of `authenticated("Admin")`.

*Source: [auth.ts:48–58](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts#L48-L58)*
