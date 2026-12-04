import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin/auth";
import { SignInForm } from "./form";

export const dynamic = "force-dynamic";

/**
 * The admin is not a page of the website: it is noindex, has none of the
 * site's chrome, and never appears in the sitemap. Anyone here already knows
 * where they are going.
 */
export const metadata: Metadata = {
  title: { absolute: "Sign in — SLN Infra admin" },
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  // Reading the session is the only way to know someone is genuinely signed in;
  // the proxy can see a cookie but not whether it means anything. Doing this
  // here, rather than there, is what stops an expired cookie from ping-ponging
  // between the two forever.
  if (await currentAdmin()) redirect("/admin");

  return (
    <main className="admin-auth">
      <div className="admin-auth-panel">
        <p className="label muted">SLN Infra</p>
        <h1>Sign in</h1>
        <p className="admin-auth-lede">
          This area holds enquiries from the website, including people&rsquo;s
          names and phone numbers. Sign out when you are finished on a shared
          machine.
        </p>
        <SignInForm next={next?.startsWith("/admin") ? next : undefined} />
      </div>
    </main>
  );
}
