import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
import "./admin.css";

/**
 * The admin's own root layout.
 *
 * This is a second root, not a nested one: `(site)` and `(admin)` are route
 * groups, each with its own `<html>`, and the project has no top-level layout
 * for them to inherit from. That is the only way for the admin to escape the
 * website's chrome — and it had to, because the site header is `position:
 * fixed` and was sitting on top of the login form, intercepting its clicks.
 *
 * Nothing the website does for atmosphere happens here. No smooth scroll, no
 * custom cursor, no page transition, no WebGL, no navigation, no footer — none
 * of it belongs in a tool somebody opens forty times a day, and all of it is
 * JavaScript this bundle now never loads. Moving between the site and the admin
 * is a full page load, which is expected when two root layouts meet.
 */

const sans = localFont({
  src: "../../../public/fonts/manrope.woff2",
  variable: "--font-sans",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  title: { absolute: "SLN Infra admin" },
  // Never indexed, never cached by an intermediary: this is somebody's data.
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={sans.variable}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
