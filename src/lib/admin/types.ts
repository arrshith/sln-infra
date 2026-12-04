/**
 * The admin domain: who can sign in, and what a signed-in session is.
 *
 * Kept separate from `lib/leads` because the two answer different questions —
 * leads are what the business collects, these are the people allowed to look at
 * them. The separation matters when access has to be revoked: a person leaves,
 * their sessions die, and not one lead is touched.
 */

/** What someone is allowed to do. Deliberately coarse — two roles, not twelve. */
export type AdminRole = "admin" | "editor";

export type AdminUser = {
  id: string;
  /** Lowercased. The login identifier. */
  email: string;
  name: string;
  role: AdminRole;
  /** scrypt output, never the password. See `passwords.ts`. */
  passwordHash: string;
  /** ISO. */
  createdAt: string;
  /** Set instead of deleting, so an audit trail survives the person. */
  disabledAt?: string;
};

/**
 * A session is a row, not a token. The cookie carries only a random id, so
 * signing out — or being signed out by someone else — takes effect on the next
 * request rather than whenever a self-describing token happens to expire.
 */
export type AdminSession = {
  /** The opaque value held in the cookie. */
  id: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  /** Rough provenance, for spotting a session that is not where it should be. */
  userAgent?: string;
};

/** What a page is given once authorization has been established. */
export type AdminIdentity = {
  user: Pick<AdminUser, "id" | "email" | "name" | "role">;
  sessionId: string;
};
