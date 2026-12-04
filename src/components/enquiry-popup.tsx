"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { EnquiryForm } from "./enquiry-form";
import { track } from "@/lib/analytics";
import { projects } from "@/lib/content";

const DELAY = 6000;
const KEY = "sln-enquiry-popup";
// Pages that already are an enquiry, or are not about finding a home.
const SKIP = [
  "/contact",
  "/channel-partners",
  "/careers",
  "/privacy",
  "/disclaimer",
];

// sessionStorage: once per visit (tab), so every new visit sees it again.
function seenThisVisit() {
  try {
    return sessionStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

/**
 * The enquiry, offered once per visit, six seconds after the visit begins.
 * Mounted in the layout, so the clock runs from arrival on the site rather
 * than restarting on every page.
 */
export function EnquiryPopup({
  deliveryEnabled,
}: {
  deliveryEnabled: boolean;
}) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = useRef(false);
  const [open, setOpen] = useState(false);

  // On a project page the popup is about that project.
  const segment = pathname.startsWith("/projects/")
    ? pathname.split("/")[2]
    : "";
  const project = projects.find((p) => p.slug === segment);

  // Following a link out of it (the privacy notice) should not leave it open.
  useEffect(() => dialog.current?.close(), [pathname]);

  useEffect(() => {
    if (shown.current || SKIP.some((p) => pathname.startsWith(p))) return;
    if (seenThisVisit()) return;
    let timer = 0;
    const show = () => {
      // Never stack on the menu or the gallery; wait for them to close.
      if (document.querySelector("dialog[open]")) {
        timer = window.setTimeout(show, 3000);
        return;
      }
      shown.current = true;
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {}
      setOpen(true);
      dialog.current?.showModal();
      // Unasked-for, so focus the dialog itself: no ring on Close, no keyboard
      // springing up on a phone. Tab still lands on Close first.
      dialog.current?.focus();
      document.body.style.overflow = "hidden";
      track({ event: "lead_form_view", form: "popup", project: project?.slug });
    };
    // performance.now() counts from when the page started loading, not from
    // hydration, and keeps counting across client-side navigations.
    timer = window.setTimeout(show, Math.max(0, DELAY - performance.now()));
    return () => window.clearTimeout(timer);
  }, [pathname, project?.slug]);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="enquiry-popup"
      aria-label="Enquire with SLN Infra"
      tabIndex={-1}
      data-lenis-prevent
      onClose={() => {
        setOpen(false);
        document.body.style.overflow = "";
      }}
      // A click on the dialog itself, not its panel, is a click on the backdrop.
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <div className="popup-body">
        <div className="popup-top">
          <span className="label">
            {project ? project.name : "Private visits"}
          </span>
          <button
            type="button"
            className="menu-close popup-close"
            onClick={close}
            aria-label="Close enquiry"
          >
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        {open && (
          <EnquiryForm
            initialProject={project?.slug ?? ""}
            visit={false}
            source="popup"
            deliveryEnabled={deliveryEnabled}
            compact
          />
        )}
      </div>
    </dialog>
  );
}
