"use client";

import { useActionState } from "react";
import { signIn, type SignInState } from "../actions";

/**
 * The form is the only client component in the admin's auth path. Everything
 * it submits is checked again on the server; nothing here is a guard.
 */
export function SignInForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(
    signIn,
    {},
  );

  return (
    <form action={action} className="admin-form">
      {next && <input type="hidden" name="next" value={next} />}

      <div className="admin-field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          autoFocus
        />
      </div>

      <div className="admin-field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>

      {/* One message for every kind of failure — see `signIn`. */}
      {state.error && (
        <p className="admin-error" role="alert">
          {state.error}
        </p>
      )}

      <button className="button button-dark" type="submit" disabled={pending}>
        <span>{pending ? "Signing in…" : "Sign in"}</span>
      </button>
    </form>
  );
}
