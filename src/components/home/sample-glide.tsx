"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { DUR, EASE, MQ, registerGsap } from "@/lib/motion";

/** How long each card holds before the row glides on. */
const HOLD_MS = 3200;

/**
 * The manifesto's material samples. On mobile the row is a native scroll-snap
 * strip (swipe works without this script); here it also glides to the next
 * card on a timer. It pauses while a finger or focus is on the row, while the
 * row is off screen or the tab hidden, and never runs for reduced motion.
 */
export function SampleGlide({ children }: { children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const { gsap } = registerGsap();
    const mm = gsap.matchMedia();

    mm.add(`${MQ.mobile} and ${MQ.motionOk}`, () => {
      const held = { touch: false, focus: false, offscreen: true };
      let tween: gsap.core.Tween | null = null;
      let last = 0;

      const step = () => {
        const [a, b] = el.children as unknown as HTMLElement[];
        return a && b ? b.offsetLeft - a.offsetLeft : 0;
      };

      const glide = () => {
        const s = step();
        const max = el.scrollWidth - el.clientWidth;
        if (!s || max <= 0) return;
        const next = el.scrollLeft >= max - 2 ? 0 : Math.min(max, (Math.round(el.scrollLeft / s) + 1) * s);
        // Snap would fight the in-between positions, so it rests during the glide.
        el.style.scrollSnapType = "none";
        const pos = { x: el.scrollLeft };
        tween = gsap.to(pos, {
          x: next,
          duration: DUR.cinematic,
          ease: EASE.inOut,
          onUpdate: () => {
            el.scrollLeft = pos.x;
          },
          onComplete: () => {
            el.style.scrollSnapType = "";
            tween = null;
          },
        });
      };

      const tick = window.setInterval(() => {
        if (held.touch || held.focus || held.offscreen || document.hidden || tween) return;
        if (Date.now() - last < HOLD_MS) return;
        glide();
      }, HOLD_MS);

      const stop = () => {
        tween?.kill();
        tween = null;
        el.style.scrollSnapType = "";
      };
      const down = () => {
        held.touch = true;
        stop();
      };
      const up = () => {
        held.touch = false;
        last = Date.now();
      };
      const focusIn = () => {
        held.focus = true;
        stop();
      };
      const focusOut = (e: FocusEvent) => {
        if (!el.contains(e.relatedTarget as Node | null)) held.focus = false;
      };

      const io = new IntersectionObserver(([entry]) => {
        held.offscreen = !entry.isIntersecting;
      });
      io.observe(el);
      el.addEventListener("pointerdown", down, { passive: true });
      window.addEventListener("pointerup", up, { passive: true });
      window.addEventListener("pointercancel", up, { passive: true });
      el.addEventListener("focusin", focusIn);
      el.addEventListener("focusout", focusOut);

      return () => {
        stop();
        window.clearInterval(tick);
        io.disconnect();
        el.removeEventListener("pointerdown", down);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        el.removeEventListener("focusin", focusIn);
        el.removeEventListener("focusout", focusOut);
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <ul ref={track} className="about-open-samples" aria-label="Materials from a finished SLN villa" tabIndex={0}>
      {children}
    </ul>
  );
}
