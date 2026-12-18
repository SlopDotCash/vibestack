// spec/counter/index.md, "The counter tracks its non-negative value, update count, and caller roles"
import { authenticated, type Sender } from "../gen/_machine.ts";
import type { Role } from "../gen/counter.effect.ts";

export interface BetterAuthSession {
  readonly user: {
    readonly id: string;
    readonly role?: string | null;
  };
  readonly activeOrganizationRole?: string | null;
}

export interface PluginAuthContext {
  readonly session: BetterAuthSession | null;
}

export class AuthorizationError extends Error {
  readonly code: "UNAUTHORIZED" | "FORBIDDEN";

  constructor(code: "UNAUTHORIZED" | "FORBIDDEN", message: string) {
    super(message);
    this.name = "AuthorizationError";
    this.code = code;
  }
}

export function resolveSender(context: PluginAuthContext): Sender<Role> {
  const session = context.session;
  if (!session) {
    return authenticated("Anonymous");
  }
  const role = session.activeOrganizationRole ?? session.user.role;
  if (role === "admin" || role === "owner") {
    return authenticated("Admin");
  }
  return authenticated("Member");
}

export function requireMember(context: PluginAuthContext): Sender<"Member" | "Admin"> {
  const session = context.session;
  if (!session) {
    throw new AuthorizationError("UNAUTHORIZED", "Verified Better Auth session required.");
  }
  const role = session.activeOrganizationRole ?? session.user.role;
  return role === "admin" || role === "owner" ? authenticated("Admin") : authenticated("Member");
}

export function requireAdmin(context: PluginAuthContext): Sender<"Admin"> {
  const session = context.session;
  if (!session) {
    throw new AuthorizationError("UNAUTHORIZED", "Verified Better Auth session required.");
  }
  const role = session.activeOrganizationRole ?? session.user.role;
  if (role !== "admin" && role !== "owner") {
    throw new AuthorizationError("FORBIDDEN", "Admin organization role required.");
  }
  return authenticated("Admin");
}
