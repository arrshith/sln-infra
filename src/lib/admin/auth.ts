import { redirect } from "next/navigation";
import { readSession } from "./session";
import type { AdminIdentity, AdminRole } from "./types";

/**
 * The data access layer the Next.js authentication guide asks for.
 *
 * Every admin page and every admin action calls one of these, close to the data
 * it is about to touch. The proxy's redirect is a convenience that keeps signed
 * out people from seeing a flash of the shell; it is explicitly not the
 * authorization check, because a proxy runs on a request the app may later
 * re-enter by other routes. Authorization that lives next to the query cannot
 * be bypassed by reaching the query another way.
 */

export async function requireAdmin(): Promise<AdminIdentity> {
  const identity = await readSession();
  if (!identity) redirect("/admin/login");
  return identity;
}

/** For the few things only a full admin may do, such as managing people. */
export async function requireRole(role: AdminRole): Promise<AdminIdentity> {
  const identity = await requireAdmin();
  if (role === "admin" && identity.user.role !== "admin")
    redirect("/admin?denied=1");
  return identity;
}

/** For rendering decisions — never for guarding data. */
export async function currentAdmin(): Promise<AdminIdentity | null> {
  return readSession();
}
