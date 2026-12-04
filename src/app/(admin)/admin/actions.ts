"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminStore } from "@/lib/admin/store";
import { verifyPassword, wasteTime } from "@/lib/admin/passwords";
import { endSession, startSession } from "@/lib/admin/session";

export type SignInState = { error?: string };

/**
 * Sign in.
 *
 * Three things here are deliberate and easy to lose in a refactor:
 *
 *  - **One message for every failure.** "No such user" and "wrong password" are
 *    the same sentence, because telling them apart turns this form into a way
 *    to discover which of SLN's staff have accounts.
 *  - **The same work either way.** With no matching user we still run a scrypt
 *    derivation, so the response time does not answer the question the message
 *    refuses to.
 *  - **Rate limiting is still required in front of this.** scrypt makes each
 *    guess expensive, which is not the same as making a thousand guesses
 *    impossible. See the note in the README before this goes public.
 */
export async function signIn(
  _state: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");

  if (!email || !password) return { error: "Enter your email and password." };

  const user = await adminStore().findUserByEmail(email);
  if (!user || user.disabledAt) {
    await wasteTime();
    return { error: "Those details don't match an account." };
  }

  if (!(await verifyPassword(password, user.passwordHash)))
    return { error: "Those details don't match an account." };

  const agent = (await headers()).get("user-agent") ?? undefined;
  await startSession(user, { userAgent: agent });

  // Only ever back into the admin: an open redirect here would let a phishing
  // link borrow this form's credibility to bounce someone off-site.
  const destination = next.startsWith("/admin") ? next : "/admin";
  redirect(destination);
}

export async function signOut(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}
