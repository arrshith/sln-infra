"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { FeaturedSpec } from "@/lib/content";
import { MQ, registerGsap } from "@/lib/motion";

/**
 * The materials, inspected one at a time. On desktop the photograph is a
 * sample held on the wall: it stays in view (CSS sticky) while the five
 * specifications pass beside it, and each one wipes its own photo into the
 * frame. ScrollTrigger only reports which specification is being read; the
 * wipe itself is a clip-path transition in CSS, and reduced motion turns it
 * into a plain swap.
 *
 * Below desktop the frame is held above the text instead of beside it, so
 * a specification counts as read lower on the screen, under the frame.
 */
export function SpecGallery({ specs }: { specs: FeaturedSpec[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const line = window.matchMedia(MQ.desktop).matches ? "60%" : "64%";
    const { gsap, ScrollTrigger } = registerGsap();
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".spec-item", el).forEach((item, i) => {
        ScrollTrigger.create({
          trigger: item,
          start: `top ${line}`,
          end: `bottom ${line}`,
          onToggle: (self) => {
            if (self.isActive) setActive(i);
          },
          // Scrolling back above the first specification returns the frame to
          // it, rather than leaving whichever photo was last in view.
          onLeaveBack: i === 0 ? () => setActive(0) : undefined,
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div className="spec-gallery" ref={root}>
      <div className="spec-frame" aria-hidden="true">
        <div className="spec-frame-plate">
          {specs.map((spec, i) => (
            <div
              key={spec.id}
              className="spec-frame-photo"
              data-state={i === active ? "on" : i < active ? "past" : "next"}
            >
              <Image
                src={spec.image.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 44vw, 92vw"
              />
            </div>
          ))}
        </div>
        <p className="spec-frame-tag">{specs[active]?.material}</p>
      </div>

      <ol className="spec-list">
        {specs.map((spec) => (
          <li className="spec-item" key={spec.id}>
            <h3 className="spec-item-title">{spec.title}</h3>
            <p className="spec-item-detail">{spec.detail}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
