import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { adminStore } from "./store";
import type { AdminIdentity, AdminSession, AdminUser } from "./types";

/**
 * Sessions, as rows rather than tokens.
 *
 * The cookie holds nothing but a random id. Everything the server needs is
 * looked up, which means a session can be ended the instant someone should no
 * longer be in here — the property a self-describing JWT cannot give you
 * without building a revocation list, which is a session table with extra
 * steps. This admin holds buyers' names and phone numbers; being able to revoke
 * access immediately is worth a database round trip per request.
 *
 * SERVER ONLY. Nothing here may be imported from a file carrying "use client".
 */

const COOKIE = "sln_admin_session";
/** A working fortnight. Long enough not to nag, short enough to expire. */
const LIFETIME_MS = 14 * 24 * 60 * 60 * 1000;

/** 256 bits from the CSPRNG — not guessable, and never derived from the user. */
function newSessionId(): string {
  return randomBytes(32).toString("base64url");
}

export async function startSession(
  user: AdminUser,
  context: { userAgent?: string } = {},
): Promise<AdminSession> {
  const store = adminStore();
  const now = new Date();
  const session: AdminSession = {
    id: newSessionId(),
    userId: user.id,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + LIFETIME_MS).toISOString(),
    userAgent: context.userAgent?.slice(0, 200),
  };
  await store.createSession(session);
  await store.deleteExpiredSessions(now.toISOString());

  const jar = await cookies();
  jar.set(COOKIE, session.id, {
    httpOnly: true,
    // Secure in production, always — the admin is an HTTPS-only surface.
    //
    // Note what this means on plain http: WebKit refuses a Secure cookie even
    // on localhost, where Chromium and Firefox accept it, so Safari users would
    // sign in successfully and be signed out again by the next request. That is
    // the correct outcome for an unencrypted deployment, not a bug to paper
    // over — serve the admin over HTTPS.
    //
    // `ADMIN_INSECURE_COOKIES` exists so the test suite can drive a production
    // build over http. It is never set in a real deployment, and it is opt-in
    // precisely so a missing proxy header can never silently downgrade this.
    secure:
      process.env.NODE_ENV === "production" &&
      !process.env.ADMIN_INSECURE_COOKIES,
    sameSite: "lax",
    path: "/",
    expires: new Date(session.expiresAt),
  });
  return session;
}

/**
 * Who is making this request, or null. Expired rows are deleted on sight
 * rather than merely ignored, so the table does not grow forever.
 */
export async function readSession(): Promise<AdminIdentity | null> {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (!id) return null;

  const store = adminStore();
  const session = await store.findSession(id);
  if (!session) return null;

  if (session.expiresAt <= new Date().toISOString()) {
    await store.deleteSession(session.id);
    return null;
  }

  const user = await store.findUserById(session.userId);
  // A disabled account keeps its rows for the audit trail but stops being a
  // way in, on the very next request.
  if (!user || user.disabledAt) {
    await store.deleteSession(session.id);
    return null;
  }

  return {
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
    sessionId: session.id,
  };
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (id) await adminStore().deleteSession(id);
  jar.delete(COOKIE);
}

/** The name the proxy looks for. Exported so the two cannot drift apart. */
export const SESSION_COOKIE = COOKIE;
