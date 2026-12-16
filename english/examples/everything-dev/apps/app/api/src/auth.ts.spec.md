# auth.ts

*Source: [examples/everything-dev/apps/app/api/src/auth.ts](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts) · TypeScript · rev `4f5db89548bf`*

## Overview

```mermaid
flowchart LR
    requireMember["requireMember"]
    AuthorizationError["AuthorizationError"]
    requireAdmin["requireAdmin"]
    requireMember --> AuthorizationError
    requireAdmin --> AuthorizationError
```

## Data Shapes & Contracts

### `BetterAuthSession` *(Data Shape)* · [auth.ts:5–11](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts#L5-L11)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **user** | `{ readonly id: string; readonly role?: string \| null; }` | required, read-only |
| **activeOrganizationRole** | text or none | optional, read-only |

### `PluginAuthContext` *(Data Shape)* · [auth.ts:13–15](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts#L13-L15)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **session** | `BetterAuthSession` or none | required, read-only |

### `AuthorizationError` *(Class)* · [auth.ts:17–25](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts#L17-L25)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **code** | "UNAUTHORIZED" or "FORBIDDEN" | required, read-only |

## Behavior

### `resolveSender(context)`

*Takes `context` (`PluginAuthContext`); returns `Sender<Role>`.*

- Sets the session to the context's session.
- If the session is missing, delegates to `authenticated("Anonymous")`.
- Sets the role to the session's active organization role (falling back to the session's user role).
- If the role is "admin" or the role is "owner", delegates to `authenticated("Admin")`.
- Delegates to `authenticated("Member")`.

*Source: [auth.ts:27–37](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts#L27-L37)*

### `requireMember(context)`

*Takes `context` (`PluginAuthContext`); returns `Sender<"Member"` or `"Admin">`.*

Sets the session to the context's session, throws `AuthorizationError` if the session is missing, sets the role to the session's active organization role (falling back to the session's user role), and returns whether the role is "admin" or the role is `"owner" ? authenticated("Admin") : authenticated("Member")`.

*Source: [auth.ts:39–46](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts#L39-L46)*

### `requireAdmin(context)`

*Takes `context` (`PluginAuthContext`); returns `Sender<"Admin">`.*

- Sets the session to the context's session.
- Throws `AuthorizationError` if the session is missing.
- Sets the role to the session's active organization role (falling back to the session's user role).
- Throws `AuthorizationError` if the role is neither "admin" nor "owner".
- Delegates to `authenticated("Admin")`.

*Source: [auth.ts:48–58](../../../../../../../examples/everything-dev/apps/app/api/src/auth.ts#L48-L58)*
