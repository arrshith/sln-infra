"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/** How long each position holds before the row moves on. */
const INTERVAL_MS = 6000;

/**
 * The review row, as a slider: a native scroll-snap track (so touch swipe and
 * keyboard scrolling work without any of this script), advanced on a timer.
 *
 * The timer stops whenever someone might be reading — pointer over the row,
 * focus inside it, the row off screen, the tab hidden — and never starts for
 * reduced motion. The cards themselves are rendered on the server and passed
 * in as children; this component only moves them.
 */
export function VoicesSlider({
  count,
  children,
}: {
  count: number;
  children: ReactNode;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [positions, setPositions] = useState(count);
  const held = useRef({ hover: false, focus: false, offscreen: true });

  /** Card width plus gap: the distance between two snap points. */
  const step = useCallback(() => {
    const el = track.current;
    const first = el?.children[0] as HTMLElement | undefined;
    const second = el?.children[1] as HTMLElement | undefined;
    if (!el || !first) return 0;
    return second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const el = track.current;
      if (!el) return;
      el.scrollTo({ left: index * step(), behavior: "smooth" });
    },
    [step],
  );

  // How many snap positions the row has at this width, and which one is in
  // view — read from the scroll position, so a swipe updates the dots too.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const s = step();
      if (!s) return;
      const visible = Math.max(1, Math.round((el.clientWidth + 1) / s));
      setPositions(Math.max(1, count - visible + 1));
      setActive(Math.round(el.scrollLeft / s));
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      ro.disconnect();
    };
  }, [count, step]);

  useEffect(() => {
    const el = track.current;
    if (!el || positions < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(([entry]) => {
      held.current.offscreen = !entry.isIntersecting;
    });
    io.observe(el);

    const timer = window.setInterval(() => {
      const h = held.current;
      if (h.hover || h.focus || h.offscreen || document.hidden) return;
      const s = step();
      if (!s) return;
      const current = Math.round(el.scrollLeft / s);
      goTo(current + 1 >= positions ? 0 : current + 1);
    }, INTERVAL_MS);

    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [positions, goTo, step]);

  return (
    <div
      className="voices-slider"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") held.current.hover = true;
      }}
      onPointerLeave={() => {
        held.current.hover = false;
      }}
      onFocus={() => {
        held.current.focus = true;
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          held.current.focus = false;
      }}
    >
      <ul
        ref={track}
        className="voices-grid"
        aria-label="Google reviews"
        tabIndex={0}
      >
        {children}
      </ul>

      {positions > 1 && (
        <div className="voices-controls">
          <div className="voices-dots">
            {Array.from({ length: positions }, (_, i) => (
              <button
                key={i}
                type="button"
                className="voices-dot"
                aria-label={`Show review ${i + 1}`}
                aria-current={i === active ? "true" : undefined}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <div className="voices-arrows">
            <button
              type="button"
              className="voices-arrow"
              aria-label="Previous review"
              onClick={() => goTo(active <= 0 ? positions - 1 : active - 1)}
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              className="voices-arrow"
              aria-label="Next review"
              onClick={() => goTo(active + 1 >= positions ? 0 : active + 1)}
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
